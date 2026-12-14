/**
 * CRAVE — Orders API
 */
import { apiClient } from './apiClient.js';
import { USE_MOCK_DATA, mockMenuItems } from './mockData.js';

let mockOrderCounter = 231;

// In-memory mock order store
const mockOrders = {};

export async function placeOrderApi(items, customer) {
  if (USE_MOCK_DATA) {
    return Promise.reject(new Error("Mock orders disabled during backend integration."));
  }
  const order = await apiClient.post('/api/orders', { items, customer });
  return { orderNumber: order.orderNumber, order };
}

export async function trackOrderApi(orderNumber, rollNumber) {
  if (USE_MOCK_DATA) {
    const cleanNum = String(orderNumber || '').trim();
    const cleanRoll = String(rollNumber || '').trim().toLowerCase();

    const match = Object.values(mockOrders).find(o => {
      const numMatch = String(o.orderNumber || '') === cleanNum || String(o._id || '') === cleanNum;
      const rollMatch = String(o.customer?.rollNumber || '').trim().toLowerCase() === cleanRoll;
      return numMatch && rollMatch;
    });

    if (!match) {
      const err = new Error("Order not found or roll number does not match.");
      err.message = "404 - Order not found or roll number does not match.";
      return Promise.reject(err);
    }
    return Promise.resolve(match);
  }
  return apiClient.post('/api/orders/track', { orderNumber, rollNumber });
}

export async function trackActiveOrdersApi(rollNumber) {
  if (USE_MOCK_DATA) {
    const cleanRoll = String(rollNumber || '').trim().toLowerCase();
    const matches = Object.values(mockOrders)
      .filter((o) => {
        const rollMatch = String(o.customer?.rollNumber || '').trim().toLowerCase() === cleanRoll;
        const isActive = !['completed', 'cancelled'].includes(o.status);
        return rollMatch && isActive;
      })
      .reverse();
    return Promise.resolve(matches);
  }
  return apiClient.post('/api/orders/track/active', { rollNumber });
}

export async function deleteOrderApi(orderIdOrNumber, rollNumber) {
  if (USE_MOCK_DATA) {
    const cleanId = String(orderIdOrNumber || '').trim().toUpperCase();
    const cleanRoll = String(rollNumber || '').trim().toUpperCase();
    const matchKey = Object.keys(mockOrders).find((k) => {
      const o = mockOrders[k];
      return (
        String(o.orderNumber || '').toUpperCase() === cleanId ||
        String(o._id || '').toUpperCase() === cleanId
      );
    });
    if (!matchKey) return Promise.reject(new Error('Order not found'));
    const target = mockOrders[matchKey];
    const targetRoll = String(target.customer?.rollNumber || '').trim().toUpperCase();
    if (cleanRoll && targetRoll !== cleanRoll) {
      return Promise.reject(new Error('Invalid roll number for this order'));
    }
    if (!['placed', 'accepted'].includes(target.status)) {
      return Promise.reject(new Error('Order can only be deleted before preparation starts.'));
    }
    target.status = 'cancelled';
    target.updatedAt = new Date().toISOString();
    return Promise.resolve(target);
  }
  const query = rollNumber ? `?rollNumber=${encodeURIComponent(rollNumber)}` : '';
  return apiClient.delete(`/api/orders/${encodeURIComponent(orderIdOrNumber)}${query}`);
}

export async function getMyOrdersApi() {
  if (USE_MOCK_DATA) {
    return Promise.resolve(Object.values(mockOrders).reverse());
  }
  return apiClient.get('/api/orders/my');
}

export async function getAllOrdersApi() {
  if (USE_MOCK_DATA) {
    return Promise.resolve(Object.values(mockOrders).reverse());
  }
  return apiClient.get('/api/orders');
}

export async function getOrderApi(id) {
  if (USE_MOCK_DATA) {
    return new Promise((resolve) =>
      setTimeout(() => resolve(mockOrders[id] || null), 300)
    );
  }
  return apiClient.get(`/api/orders/${id}`);
}

export async function updateOrderStatusApi(id, status) {
  if (USE_MOCK_DATA) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (mockOrders[id]) {
          mockOrders[id].status = status;
          mockOrders[id].updatedAt = new Date().toISOString();
        }
        resolve(mockOrders[id]);
      }, 300);
    });
  }
  return apiClient.patch(`/api/orders/${id}/status`, { status });
}

// Mock: advance order status (for demo — normally admin does this)
export function mockAdvanceOrderStatus(orderId) {
  const order = mockOrders[orderId];
  if (!order) return;
  const flow = ['placed', 'accepted', 'preparing', 'ready', 'completed'];
  const idx = flow.indexOf(order.status);
  if (idx >= 0 && idx < flow.length - 1) {
    order.status = flow[idx + 1];
    order.updatedAt = new Date().toISOString();
  }
}

// Expose mock store for demo "admin advance" button on tracking page
export function getMockOrders() { return mockOrders; }
