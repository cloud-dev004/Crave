/**
 * CRAVE — Chatbot API
 */
import { apiClient } from './apiClient.js';
import { USE_MOCK_DATA, mockMenuItems } from './mockData.js';
import { getMockOrders } from './orders.api.js';

function extractOrderNumber(text) {
  if (!text) return null;
  const str = String(text).toUpperCase().trim();
  const matchCWithHyphen = str.match(/#?(C-\d{3,6})/i);
  if (matchCWithHyphen) return matchCWithHyphen[1].toUpperCase();
  const matchCNoHyphen = str.match(/#?C(\d{3,6})\b/i);
  if (matchCNoHyphen) return `C-${matchCNoHyphen[1]}`;
  const matchOrd = str.match(/#?(ORD-\d{3,6})/i);
  if (matchOrd) return matchOrd[1].toUpperCase();
  const matchDigits = str.match(/(?:ORDER|#|\b)\s*(\d{3,6})\b/i);
  if (matchDigits) return matchDigits[1];
  return null;
}

function extractRollNumber(text) {
  if (!text) return null;
  const str = String(text).toUpperCase().trim();
  const match = str.match(/\b([0-9]{2}[A-Z]{2,4}[0-9]{2,4})\b/i);
  if (match) return match[1].toUpperCase();
  return null;
}

/* Rule-based mock chatbot response */
function mockChatResponse(question, options = {}) {
  const q = String(question).toLowerCase();

  const extractedNum = extractOrderNumber(question);
  const extractedRoll = extractRollNumber(question);

  const targetOrderNum = extractedNum || options.orderNumber || null;
  const targetRollNum = extractedRoll || options.rollNumber || null;

  // Order status query check
  const isOrderQuery =
    targetOrderNum ||
    q.includes('order') ||
    q.includes('status') ||
    q.includes('where') ||
    q.includes('ready') ||
    q.includes('track');

  if (isOrderQuery) {
    if (!targetOrderNum) {
      return {
        answer: "Sure! What is your order number? (e.g. **C-8529**)",
        intent: 'ORDER_STATUS',
        requiresOrderNumber: true,
        sources: ['crave_assistant'],
      };
    }

    if (!targetRollNum) {
      return {
        answer: `I found order **${targetOrderNum}**. Please enter your roll number so I can verify ownership and check its status.`,
        intent: 'ORDER_STATUS',
        requiresRollNumber: true,
        orderNumber: targetOrderNum,
        sources: ['crave_assistant'],
      };
    }

    // Lookup in mock store
    const mockOrders = getMockOrders() || {};
    const matchOrder = Object.values(mockOrders).find(
      (o) =>
        String(o.orderNumber || '').toUpperCase() === targetOrderNum.toUpperCase() ||
        String(o._id || '').toUpperCase() === targetOrderNum.toUpperCase()
    );

    if (!matchOrder) {
      return {
        answer: `That order number (**${targetOrderNum}**) wasn't found. Please check the number and try again.`,
        intent: 'ORDER_STATUS',
        orderNumber: targetOrderNum,
        notFound: true,
        sources: ['mock_data'],
      };
    }

    // Ownership check
    const cleanRoll = String(targetRollNum).toUpperCase().trim();
    const mockRoll = String(matchOrder.customer?.rollNumber || matchOrder.student?.rollNumber || '').toUpperCase().trim();

    if (mockRoll && mockRoll !== cleanRoll) {
      return {
        answer: `I couldn't verify that order with roll number **${targetRollNum}**. Please check your details and try again.`,
        intent: 'ORDER_STATUS',
        orderNumber: targetOrderNum,
        verificationFailed: true,
        sources: ['mock_data'],
      };
    }

    // Format status
    const statusMap = {
      placed: `Order **${targetOrderNum}** has been placed! 📋 Waiting for kitchen acceptance.`,
      accepted: `Order **${targetOrderNum}** has been accepted! ✅ Kitchen is preparing.`,
      preparing: `Order **${targetOrderNum}** is currently **PREPARING**! 👨‍🍳 Food is being prepared.`,
      ready: `Great news! Order **${targetOrderNum}** is **READY** for pickup! 🔔`,
      completed: `Order **${targetOrderNum}** has been completed. 🎉 Enjoy your meal!`,
      cancelled: `Order **${targetOrderNum}** was cancelled. ❌`,
    };

    return {
      answer: statusMap[matchOrder.status] || `Order **${targetOrderNum}** is currently **${matchOrder.status.toUpperCase()}**.`,
      intent: 'ORDER_STATUS',
      verified: true,
      orderNumber: targetOrderNum,
      order: matchOrder,
      sources: ['mock_data'],
    };
  }

  // Non-order default answers
  if (q.includes('veg') && !q.includes('non')) {
    const vegItems = mockMenuItems.filter((i) => i.isVeg && i.isAvailable);
    const list = vegItems.map((i) => `• ${i.name} — ₹${i.price} · ${i.prepTime} min`).join('\n');
    return {
      answer: `Here are the vegetarian options available today:\n\n${list}\n\nAll great choices! 🥬`,
      sources: ['menu_data'],
    };
  }

  if (q.includes('under ₹50') || q.includes('under 50') || q.includes('cheap')) {
    const cheap = mockMenuItems.filter((i) => i.price <= 50 && i.isAvailable);
    const list = cheap.map((i) => `• ${i.name} — ₹${i.price}`).join('\n');
    return {
      answer: `Items available under ₹50:\n\n${list}\n\nGreat value meals! ⚡`,
      sources: ['menu_data'],
    };
  }

  return {
    answer: "I'm currently focused on order tracking! 🔥\n\nTry asking: *'Where is my order C-8529?'* or *'Is C-8529 ready for pickup?'*",
    sources: ['faq'],
  };
}

export async function askChatbotApi(question, options = {}) {
  if (USE_MOCK_DATA) {
    return new Promise((resolve) =>
      setTimeout(() => resolve(mockChatResponse(question, options)), 400 + Math.random() * 300)
    );
  }
  return apiClient.post('/api/chatbot/ask', {
    question,
    orderNumber: options.orderNumber,
    rollNumber: options.rollNumber,
    studentId: options.studentId,
  });
}
