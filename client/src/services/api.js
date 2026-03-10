import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URI || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

export const sentimentApi = {
  analyzeSentiment: async (productId = 'default', options = {}) => {
    try {
      const response = await api.post(`/sentiment/analyze/${productId}`, options);
      return response.data;
    } catch (error) {
      console.error('Sentiment fetch failed:', error);
      throw error;
    }
  },
};
