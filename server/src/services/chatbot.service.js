/**
 * CRAVE AI — Chatbot Service
 * Deterministic (rule-based) intent detection, order number & roll number extraction,
 * and conversational response generation for order tracking.
 */

// Normalize order number format (e.g. "c8529" -> "C-8529", "#c-8529" -> "C-8529")
function extractOrderNumber(text) {
  if (!text) return null;
  const str = String(text).toUpperCase().trim();

  // Pattern 1: C-1234 or #C-1234
  const matchCWithHyphen = str.match(/#?(C-\d{3,6})/i);
  if (matchCWithHyphen) return matchCWithHyphen[1].toUpperCase();

  // Pattern 2: C1234 or #C1234 -> format to C-1234
  const matchCNoHyphen = str.match(/#?C(\d{3,6})\b/i);
  if (matchCNoHyphen) return `C-${matchCNoHyphen[1]}`;

  // Pattern 3: ORD-123 or #ORD-123
  const matchOrd = str.match(/#?(ORD-\d{3,6})/i);
  if (matchOrd) return matchOrd[1].toUpperCase();

  // Pattern 4: Standalone digits if prefixed with # or order/number keyword e.g. "order 101", "#101"
  const matchDigits = str.match(/(?:ORDER|#|\b)\s*(\d{3,6})\b/i);
  if (matchDigits) return matchDigits[1];

  return null;
}

// Extract roll number (e.g. "23MCA101", "21CS045", "101CS20")
function extractRollNumber(text) {
  if (!text) return null;
  const str = String(text).toUpperCase().trim();

  // Look for alphanumeric patterns typical of roll numbers e.g. 23MCA101, 21CS045, etc.
  const match = str.match(/\b([0-9]{2}[A-Z]{2,4}[0-9]{2,4})\b/i);
  if (match) return match[1].toUpperCase();

  return null;
}

// Detect intent from natural language input
function detectIntent(text) {
  if (!text) return 'GENERAL_HELP';
  const q = String(text).toLowerCase().trim();

  // Follow-up: Items ordered
  if (q.includes('what did i order') || q.includes('items') || q.includes('what food') || q.includes('my items')) {
    return 'ORDER_DETAILS';
  }

  // Follow-up: Total / Price
  if (q.includes('how much') || q.includes('total') || q.includes('cost') || q.includes('price') || q.includes('bill')) {
    return 'ORDER_TOTAL';
  }

  // Follow-up: Payment status
  if (q.includes('paid') || q.includes('payment') || q.includes('upi') || q.includes('bill paid')) {
    return 'ORDER_PAYMENT';
  }

  // Order status intent
  if (
    q.includes('order') ||
    q.includes('where is') ||
    q.includes('status') ||
    q.includes('ready') ||
    q.includes('track') ||
    q.includes('check') ||
    q.includes('prepared') ||
    q.includes('kitchen') ||
    q.includes('food') ||
    q.includes('active') ||
    extractOrderNumber(text) ||
    extractRollNumber(text)
  ) {
    return 'ORDER_STATUS';
  }

  return 'GENERAL_HELP';
}

// Generate natural language response for order status
function formatStatusResponse(order) {
  const num = order.orderNumber || order._id?.slice(-6);
  const status = order.status?.toLowerCase();

  const statusMessages = {
    placed: `Order **${num}** has been placed! 📋 It is waiting for the kitchen to accept it.`,
    accepted: `Order **${num}** has been accepted by the kitchen! ✅ Preparation will start shortly.`,
    preparing: `Order **${num}** is currently **PREPARING**! 👨‍🍳 Your food is being prepared in the kitchen.`,
    ready: `Great news! Order **${num}** is **READY** for pickup! 🔔 Please visit the counter to collect your food.`,
    completed: `Order **${num}** has been marked as **COMPLETED**. 🎉 Hope you enjoyed your meal!`,
    cancelled: `Order **${num}** was **CANCELLED**. ❌ Please check with the canteen staff if you have questions.`,
  };

  return statusMessages[status] || `Order **${num}** is currently **${order.status?.toUpperCase()}**.`;
}

// Format itemized details response
function formatItemsResponse(order) {
  const num = order.orderNumber || order._id?.slice(-6);
  if (!order.items || order.items.length === 0) {
    return `Order **${num}** has no listed items.`;
  }

  const itemsList = order.items
    .map((item) => `• ${item.name} × ${item.quantity} (₹${item.price * item.quantity})`)
    .join('\n');

  return `Here are the items in Order **${num}**:\n\n${itemsList}\n\n**Total Amount**: ₹${order.totalAmount}`;
}

// Format total cost response
function formatTotalResponse(order) {
  const num = order.orderNumber || order._id?.slice(-6);
  return `The total amount for Order **${num}** is **₹${order.totalAmount}**.`;
}

// Format payment status response
function formatPaymentResponse(order) {
  const num = order.orderNumber || order._id?.slice(-6);
  const isPaid = order.paymentStatus === 'completed' || order.paymentStatus === 'paid';
  if (isPaid) {
    return `Payment for Order **${num}** is **PAID** ✅.`;
  }
  return `Order **${num}** payment status is currently **PENDING** 💳 (Pay via cash or UPI at the counter).`;
}

function formatActiveOrdersResponse(orders, rollNumber) {
  if (!orders || orders.length === 0) {
    return `No active orders found for roll number **${rollNumber}**.`;
  }
  if (orders.length === 1) {
    return formatStatusResponse(orders[0]);
  }
  const lines = orders.map((o) => {
    const num = o.orderNumber || o._id?.slice(-6);
    const count = o.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
    return `• **#${num}** — **${o.status?.toUpperCase()}** (${count} item${count === 1 ? '' : 's'}, ₹${o.totalAmount})`;
  });
  return `You have **${orders.length} active orders** for **${rollNumber}**:\n\n${lines.join('\n')}`;
}

module.exports = {
  extractOrderNumber,
  extractRollNumber,
  detectIntent,
  formatStatusResponse,
  formatItemsResponse,
  formatTotalResponse,
  formatPaymentResponse,
  formatActiveOrdersResponse,
};
