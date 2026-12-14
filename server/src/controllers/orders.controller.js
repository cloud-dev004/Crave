const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');
const { generateOrderNumber } = require('../services/orderNumber.service');

const createOrder = async (req, res, next) => {
  try {
    const { items, customer } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order items are required'
      });
    }

    // Determine identity
    let studentId = null;
    let orderCustomer = { name: 'Guest', rollNumber: 'UNKNOWN' };

    if (req.user && req.user.userId) {
      studentId = req.user.userId;
      // In a real system, you might fetch user to get name/rollNumber, 
      // but legacy orders might not have customer populated anyway.
    } else {
      if (!customer || !customer.name || !customer.rollNumber) {
        return res.status(400).json({
          success: false,
          message: 'Customer name and roll number are required for guest checkout'
        });
      }
      orderCustomer = {
        name: customer.name.trim(),
        rollNumber: customer.rollNumber.trim()
      };
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      if (!item.menuItemId || !item.quantity || item.quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item data (requires valid menuItemId and quantity > 0)'
        });
      }

      const menuItem = await MenuItem.findById(item.menuItemId);
      
      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: `Menu item with id ${item.menuItemId} not found`
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Menu item ${menuItem.name} is currently unavailable`
        });
      }

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity
      });

      totalAmount += menuItem.price * item.quantity;
    }

    const orderNumber = await generateOrderNumber();

    const orderData = {
      orderNumber,
      items: orderItems,
      totalAmount,
      status: 'placed',
      paymentStatus: 'pending'
    };

    if (studentId) {
      orderData.student = studentId;
    } else {
      orderData.customer = orderCustomer;
    }

    const order = await Order.create(orderData);

    res.status(201).json({
      success: true,
      data: order
    });

  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ student: req.user.userId }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('student', 'name rollNumber email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        errorCode: 'NOT_FOUND'
      });
    }

    // Authorization check
    if (req.user.role !== 'admin' && order.student._id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.',
        errorCode: 'FORBIDDEN'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('student', 'name rollNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const validTransitions = {
  placed: ['accepted', 'cancelled'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['completed'],
  completed: [],
  cancelled: []
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        errorCode: 'NOT_FOUND'
      });
    }

    const currentStatus = order.status;
    const allowedNextStatuses = validTransitions[currentStatus] || [];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${currentStatus} to ${status}`
      });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

const trackOrder = async (req, res, next) => {
  try {
    const { orderNumber, rollNumber } = req.body;

    if (!orderNumber || !rollNumber) {
      return res.status(400).json({
        success: false,
        message: 'orderNumber and rollNumber are required to track an order'
      });
    }

    const cleanOrderNum = String(orderNumber).trim();
    const escapedOrderNum = cleanOrderNum.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const order = await Order.findOne({
      orderNumber: { $regex: new RegExp(`^${escapedOrderNum}$`, 'i') }
    }).populate('student', 'name rollNumber email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify ownership (trimmed, case-insensitive)
    // 1. If it's a guest order, check customer.rollNumber
    // 2. If it's a legacy student order, check populated student.rollNumber
    const cleanReqRoll = String(rollNumber).trim().toUpperCase();
    const custRoll = order.customer?.rollNumber ? String(order.customer.rollNumber).trim().toUpperCase() : '';
    const studRoll = order.student?.rollNumber ? String(order.student.rollNumber).trim().toUpperCase() : '';
    const isOwner = Boolean(cleanReqRoll && (custRoll === cleanReqRoll || studRoll === cleanReqRoll));

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Invalid roll number for this order',
        errorCode: 'FORBIDDEN'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

const trackActiveOrdersByRoll = async (req, res, next) => {
  try {
    const { rollNumber } = req.body;

    if (!rollNumber || !String(rollNumber).trim()) {
      return res.status(400).json({
        success: false,
        message: 'rollNumber is required to track active orders'
      });
    }

    const cleanRoll = String(rollNumber).trim();
    const escapedRoll = cleanRoll.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rollRegex = new RegExp(`^${escapedRoll}$`, 'i');

    const matchingUsers = await User.find({ rollNumber: rollRegex }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);

    const ownerFilter = userIds.length > 0
      ? { $or: [{ 'customer.rollNumber': rollRegex }, { student: { $in: userIds } }] }
      : { 'customer.rollNumber': rollRegex };

    const orders = await Order.find({
      ...ownerFilter,
      status: { $nin: ['completed', 'cancelled'] }
    })
      .populate('student', 'name rollNumber email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rawRoll = req.body?.rollNumber || req.query?.rollNumber;

    const escapedId = String(id).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const queryConditions = [
      { orderNumber: { $regex: new RegExp(`^${escapedId}$`, 'i') } }
    ];
    if (mongoose.Types.ObjectId.isValid(id)) {
      queryConditions.push({ _id: id });
    }

    const order = await Order.findOne({ $or: queryConditions })
      .populate('student', 'name rollNumber email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        errorCode: 'NOT_FOUND'
      });
    }

    // Ownership check: admin, owning authenticated student, or matching rollNumber
    let isAuthorized = false;
    if (req.user) {
      if (req.user.role === 'admin') {
        isAuthorized = true;
      } else if (order.student && order.student._id.toString() === req.user.userId) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized && rawRoll) {
      const cleanReqRoll = String(rawRoll).trim().toUpperCase();
      const custRoll = order.customer?.rollNumber ? String(order.customer.rollNumber).trim().toUpperCase() : '';
      const studRoll = order.student?.rollNumber ? String(order.student.rollNumber).trim().toUpperCase() : '';
      if (cleanReqRoll && (custRoll === cleanReqRoll || studRoll === cleanReqRoll)) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Invalid roll number or unauthorized to delete this order',
        errorCode: 'FORBIDDEN'
      });
    }

    // Only allow soft-delete before 'preparing' status
    if (!['placed', 'accepted'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order can only be deleted before preparation starts.'
      });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, status: { $in: ['placed', 'accepted'] } },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(400).json({
        success: false,
        message: 'Order can only be deleted before preparation starts.'
      });
    }

    res.status(200).json({
      success: true,
      data: updatedOrder,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  trackOrder,
  trackActiveOrdersByRoll,
  deleteOrder
};
