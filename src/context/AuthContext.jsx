import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

const clearGuestSession = () => {
  sessionStorage.removeItem('isGuest');
  sessionStorage.removeItem('guest_logs');
  localStorage.removeItem('isGuest');
  localStorage.removeItem('guest_logs');
  localStorage.removeItem('guestLogs');
};

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(sessionStorage.getItem('isGuest') === 'true');

  // Hydrate state saat pertama kali load
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsGuest(false);
      clearGuestSession();
    } else if (sessionStorage.getItem('isGuest') === 'true') {
      setIsGuest(true);
      setUser({ name: 'Tamu', role: 'guest' });
    }
    setLoading(false);
  }, []);

  // Dipertahankan sebagai fungsi kosong agar komponen lain tidak error jika memanggilnya
  const syncGuestLogs = async () => { };

  const login = async (userData, tokenData) => {
    clearGuestSession();
    setUser(userData);
    setToken(tokenData);
    setIsGuest(false);
    localStorage.setItem('token', tokenData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    clearGuestSession();
    setUser(null);
    setToken(null);
    setIsGuest(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const loginAsGuest = () => {
    clearGuestSession();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.setItem('isGuest', 'true');
    setToken(null);
    setIsGuest(true);
    setUser({ name: 'Tamu', role: 'guest' });
    navigate('/');
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        login,
        logout,
        isAuthenticated,
        loading,
        isGuest,
        setIsGuest,
        syncGuestLogs,
        loginAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};

export default AuthContext;