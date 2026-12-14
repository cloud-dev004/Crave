/**
 * CRAVE — Auth API
 * Real API calls, with mock fallback.
 */
import { apiClient } from './apiClient.js';
import { USE_MOCK_DATA, mockLogin } from './mockData.js';

export async function loginApi(rollNumber, password) {
  if (USE_MOCK_DATA) return mockLogin(rollNumber, password);
  return apiClient.post('/api/auth/login', { rollNumber, password });
}

export async function getMeApi() {
  if (USE_MOCK_DATA) {
    const stored = localStorage.getItem('crave_user');
    if (stored) return JSON.parse(stored);
    throw new Error('Not authenticated');
  }
  return apiClient.get('/api/auth/me');
}

export async function registerApi(data) {
  if (USE_MOCK_DATA) {
    return { token: 'mock_token', user: { ...data, _id: 'new', role: 'student' } };
  }
  return apiClient.post('/api/auth/register', data);
}

export async function registerStaffApi(data) {
  if (USE_MOCK_DATA) {
    return { success: true, message: 'Mock staff account created' };
  }
  return apiClient.post('/api/auth/staff/register', data);
}
