/**
 * CRAVE — API Client
 * Centralised axios-like fetch wrapper.
 * Base URL can be switched to real backend via env var.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('crave_token');
}

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, config);

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      errMsg = data.message || errMsg;
    } catch (_) {}
    const err = new Error(errMsg);
    err.status = res.status;
    throw err;
  }

  const resData = await res.json();
  
  if (resData.success) {
    if (typeof resData.data !== 'undefined') {
      return resData.data;
    }
    if (resData.token && resData.user) {
      return { token: resData.token, user: resData.user };
    }
    if (resData.user) {
      return resData.user;
    }
  }

  return resData;
}

export const apiClient = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  patch:  (path, body)  => request('PATCH',  path, body),
  delete: (path)        => request('DELETE', path),
};
