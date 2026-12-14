/**
 * CRAVE AI — Chatbot Controller
 * Handles POST /api/chatbot/ask
 * Rule-based, deterministic, API-key-free conversational order tracking.
 */
const Order = require('../models/Order');
const User = require('../models/User');
const {
  extractOrderNumber,
  extractRollNumber,
  detectIntent,
  formatStatusResponse,
  formatItemsResponse,
  formatTotalResponse,
  formatPaymentResponse,
  formatActiveOrdersResponse,
} = require('../services/chatbot.service');

function serializeOrder(order) {
  return {
    _id: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount,
    paymentStatus: order.paymentStatus,
    items: order.items,
    createdAt: order.createdAt,
  };
}

const askChatbot = async (req, res, next) => {
  try {
    const { question, orderNumber: contextOrderNum, rollNumber: contextRollNum } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'A valid question string is required.',
      });
    }

    const q = question.trim();
    const intent = detectIntent(q);

    // Extract numbers from prompt or fallback to context
    const extractedNum = extractOrderNumber(q);
    const extractedRoll = extractRollNumber(q);

    const targetOrderNum = extractedNum || contextOrderNum || null;
    let targetRollNum = extractedRoll || contextRollNum || null;

    // Handle case where user prompt is just a raw roll number (e.g. "23MCA101")
    if (!extractedNum && !contextOrderNum && extractedRoll) {
      targetRollNum = extractedRoll;
    }

    // 1. If Intent is GENERAL_HELP and no order/roll number provided
    if (intent === 'GENERAL_HELP' && !targetOrderNum && !targetRollNum) {
      return res.status(200).json({
        success: true,
        answer: "I'm CRAVE AI, your order tracking assistant! 🔥\n\nAsk me about your active orders using your **Roll Number** or **Order #**:\n• *'Check my active orders'*\n• *'Track orders for 21CS045'*\n• *'Where is my order C-8529?'*",
        intent: 'GENERAL_HELP',
        sources: ['faq'],
      });
    }

    // 2. Roll-number-first lookup when no specific Order Number is given
    if (!targetOrderNum) {
      if (!targetRollNum) {
        return res.status(200).json({
          success: true,
          answer: "Sure! What is your **Roll Number**? (e.g. **21CS045**) — or share your Order # if you have it.",
          intent: 'ORDER_STATUS',
          requiresRollNumber: true,
          sources: ['crave_assistant'],
        });
      }

      const cleanRoll = String(targetRollNum).trim();
      const escapedRoll = cleanRoll.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rollRegex = new RegExp(`^${escapedRoll}$`, 'i');

      const matchingUsers = await User.find({ rollNumber: rollRegex }).select('_id');
      const userIds = matchingUsers.map((u) => u._id);

      const ownerFilter = userIds.length > 0
        ? { $or: [{ 'customer.rollNumber': rollRegex }, { student: { $in: userIds } }] }
        : { 'customer.rollNumber': rollRegex };

      const activeOrders = await Order.find({
        ...ownerFilter,
        status: { $nin: ['completed', 'cancelled'] },
      })
        .populate('student', 'name rollNumber email')
        .sort({ createdAt: -1 });

      if (activeOrders.length === 0) {
        return res.status(200).json({
          success: true,
          answer: `No active orders found for roll number **${cleanRoll.toUpperCase()}**. (Completed and cancelled orders are not shown.)`,
          intent: 'ORDER_STATUS',
          rollNumber: cleanRoll.toUpperCase(),
          notFound: true,
          sources: ['live_order_db'],
        });
      }

      let responseText = formatActiveOrdersResponse(activeOrders, cleanRoll.toUpperCase());
      if (activeOrders.length === 1) {
        if (intent === 'ORDER_DETAILS') responseText = formatItemsResponse(activeOrders[0]);
        else if (intent === 'ORDER_TOTAL') responseText = formatTotalResponse(activeOrders[0]);
        else if (intent === 'ORDER_PAYMENT') responseText = formatPaymentResponse(activeOrders[0]);
      }

      const serialized = activeOrders.map(serializeOrder);
      return res.status(200).json({
        success: true,
        answer: responseText,
        intent,
        verified: true,
        rollNumber: cleanRoll.toUpperCase(),
        orderNumber: activeOrders[0].orderNumber,
        order: serialized[0],
        orders: serialized,
        sources: ['live_order_db'],
      });
    }

    // 3. Missing Roll Number
    if (!targetRollNum) {
      return res.status(200).json({
        success: true,
        answer: `I found order **${targetOrderNum}**. Please enter your roll number so I can verify ownership and check its status.`,
        intent: 'ORDER_STATUS',
        requiresRollNumber: true,
        orderNumber: targetOrderNum,
        sources: ['crave_assistant'],
      });
    }

    // 4. Live Database Verification & Lookup
    // Find order in MongoDB (case-insensitive query)
    const order = await Order.findOne({
      orderNumber: { $regex: new RegExp(`^${targetOrderNum}$`, 'i') },
    }).populate('student', 'name rollNumber email');

    if (!order) {
      return res.status(200).json({
        success: true,
        answer: `That order number (**${targetOrderNum}**) wasn't found. Please check the number and try again.`,
        intent: 'ORDER_STATUS',
        orderNumber: targetOrderNum,
        notFound: true,
        sources: ['live_order_db'],
      });
    }

    // Security Verification: Compare roll numbers
    const cleanReqRoll = String(targetRollNum).trim().toUpperCase();
    let isOwner = false;

    if (order.customer && order.customer.rollNumber) {
      if (String(order.customer.rollNumber).trim().toUpperCase() === cleanReqRoll) {
        isOwner = true;
      }
    }
    if (!isOwner && order.student && order.student.rollNumber) {
      if (String(order.student.rollNumber).trim().toUpperCase() === cleanReqRoll) {
        isOwner = true;
      }
    }

    if (!isOwner) {
      return res.status(200).json({
        success: true,
        answer: `I couldn't verify that order with roll number **${targetRollNum}**. Please check your details and try again.`,
        intent: 'ORDER_STATUS',
        orderNumber: targetOrderNum,
        verificationFailed: true,
        sources: ['live_order_db'],
      });
    }

    // 5. Generate Response based on Intent
    let responseText = '';
    if (intent === 'ORDER_DETAILS') {
      responseText = formatItemsResponse(order);
    } else if (intent === 'ORDER_TOTAL') {
      responseText = formatTotalResponse(order);
    } else if (intent === 'ORDER_PAYMENT') {
      responseText = formatPaymentResponse(order);
    } else {
      // Default to ORDER_STATUS
      responseText = formatStatusResponse(order);
    }

    return res.status(200).json({
      success: true,
      answer: responseText,
      intent: intent,
      verified: true,
      orderNumber: order.orderNumber,
      order: serializeOrder(order),
      orders: [serializeOrder(order)],
      sources: ['live_order_db'],
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  askChatbot,
};
