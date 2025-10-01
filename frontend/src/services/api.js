import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout'),
};

// Chat API calls
export const chatAPI = {
  sendMessage: (message) => api.post('/api/chat/send-message', { message }),
  getHistory: (page = 1) => api.get(`/api/chat/history?page=${page}`),
  deleteMessage: (messageId) => api.delete(`/api/chat/message/${messageId}`),
  clearHistory: () => api.delete('/api/chat/clear-history'),
};

// User API calls
export const userAPI = {
  getProfile: () => api.get('/api/user/profile'),
  editProfile: (userData) => api.put('/api/user/edit-profile', userData),
  deleteAccount: () => api.delete('/api/user/delete-account'),
};

export default api;