/**
 * CRAVE — Payments API
 */
import { apiClient } from './apiClient.js';
import { USE_MOCK_DATA } from './mockData.js';

export async function createPaymentApi(orderId) {
  if (USE_MOCK_DATA) {
    return new Promise((resolve) =>
      setTimeout(() => resolve({ paymentId: 'mock_pay_' + Date.now(), gateway: 'mock', amount: 0, status: 'mock_paid' }), 600)
    );
  }
  return apiClient.post('/api/payments/create', { orderId });
}

export async function verifyPaymentApi(data) {
  if (USE_MOCK_DATA) return Promise.resolve({ status: 'paid' });
  return apiClient.post('/api/payments/verify', data);
}

export async function getPaymentApi(orderId) {
  if (USE_MOCK_DATA) return Promise.resolve(null);
  return apiClient.get(`/api/payments/${orderId}`);
}
