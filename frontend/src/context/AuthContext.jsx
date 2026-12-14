/**
 * CRAVE — AuthContext
 * Manages authentication state for the entire application.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginApi, getMeApi } from '../api/auth.api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // true = bootstrapping
  const [error, setError]     = useState(null);

  // Bootstrap: check if a token already exists
  useEffect(() => {
    const token = localStorage.getItem('crave_token');
    if (!token) {
      setLoading(false);
      return;
    }
    getMeApi()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('crave_token');
        localStorage.removeItem('crave_user');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (rollNumber, password) => {
    setError(null);
    const { token, user: u } = await loginApi(rollNumber, password);
    localStorage.setItem('crave_token', token);
    localStorage.setItem('crave_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('crave_token');
    localStorage.removeItem('crave_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
