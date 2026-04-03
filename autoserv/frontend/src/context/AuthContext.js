import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(() => JSON.parse(localStorage.getItem('as_user') || 'null'));
  const [token,   setToken]   = useState(() => localStorage.getItem('as_token') || '');
  const [loading, setLoading] = useState(false);

  // Set axios default header whenever token changes
  useEffect(() => {
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else       delete axios.defaults.headers.common['Authorization'];
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('as_token', data.token);
      localStorage.setItem('as_user',  JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } finally { setLoading(false); }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/register', payload);
      localStorage.setItem('as_token', data.token);
      localStorage.setItem('as_user',  JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem('as_token');
    localStorage.removeItem('as_user');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
