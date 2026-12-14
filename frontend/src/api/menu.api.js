/**
 * CRAVE — Menu API
 */
import { apiClient } from './apiClient.js';
import { USE_MOCK_DATA, mockGetMenu } from './mockData.js';

export async function getMenuApi(filters = {}) {
  if (USE_MOCK_DATA) return mockGetMenu(filters);

  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.available) params.set('available', 'true');
  const qs = params.toString();
  return apiClient.get(`/api/menu${qs ? '?' + qs : ''}`);
}

export async function getCanteenStatusApi() {
  return new Promise((resolve) =>
    setTimeout(() => resolve({ queue: 'Low', kitchen: 'Normal', pickup: 'Fast', estimatedMinutes: 8 }), 300)
  );
}

import { mockAddMenu, mockUpdateMenu, mockDeleteMenu, mockUpdateAvailability } from './mockData.js';

export async function addMenuApi(itemData) {
  if (USE_MOCK_DATA) return mockAddMenu(itemData);
  return apiClient.post('/api/menu', itemData);
}

export async function updateMenuApi(id, itemData) {
  if (USE_MOCK_DATA) return mockUpdateMenu(id, itemData);
  return apiClient.put(`/api/menu/${id}`, itemData);
}

export async function deleteMenuApi(id) {
  if (USE_MOCK_DATA) return mockDeleteMenu(id);
  return apiClient.delete(`/api/menu/${id}`);
}

export async function updateAvailabilityApi(id, isAvailable) {
  if (USE_MOCK_DATA) return mockUpdateAvailability(id, isAvailable);
  return apiClient.patch(`/api/menu/${id}/availability`, { isAvailable });
}
