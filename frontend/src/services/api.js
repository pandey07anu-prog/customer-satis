import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealthStatus = async () => {
  const response = await api.get('/');
  return response.data;
};

export const getDashboardMetrics = async () => {
  const response = await api.get('/dashboard');
  return response.data;
};

export const getReviews = async (params = {}) => {
  const response = await api.get('/reviews', { params });
  return response.data;
};

export const uploadReviewsFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const triggerAnalysis = async (reviewIds = null) => {
  const response = await api.post('/analyse', { review_ids: reviewIds });
  return response.data;
};

export const getAIRecommendations = async () => {
  const response = await api.get('/recommendations');
  return response.data;
};

export const askAIQuestion = async (question, categoryFilter = 'All') => {
  const response = await api.post('/ask-ai', {
    question,
    category_filter: categoryFilter,
  });
  return response.data;
};

export const deleteReview = async (reviewId) => {
  const response = await api.delete(`/review/${reviewId}`);
  return response.data;
};

export default api;
