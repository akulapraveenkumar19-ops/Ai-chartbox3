import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('chatbot_token');
    const profile = localStorage.getItem('chatbot_user');
    if (token && profile) {
      setUser(JSON.parse(profile));
    }
    setLoading(false);
  }, []);

  const handleLogin = async (credentials) => {
    const response = await axiosClient.post('/auth/login', credentials);
    const { token, user } = response.data;
    localStorage.setItem('chatbot_token', token);
    localStorage.setItem('chatbot_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const handleRegister = async (payload) => {
    const response = await axiosClient.post('/auth/register', payload);
    const { token, user } = response.data;
    localStorage.setItem('chatbot_token', token);
    localStorage.setItem('chatbot_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const handleLogout = () => {
    localStorage.removeItem('chatbot_token');
    localStorage.removeItem('chatbot_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, handleLogin, handleRegister, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
