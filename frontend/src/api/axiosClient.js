import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

// When running the frontend dev server Vite proxies `/api` to the backend.
// For other environments provide a sensible fallback so requests still work
// (e.g. when previewing a built site). Enable credentials to match
// server-side CORS `credentials: true` when cookies are used.
const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

axiosClient.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('chatbot_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;
