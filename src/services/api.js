import axios from 'axios';

export const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_BASE_URL = `${BACKEND_URL}/api/expenses`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getExpenses = async () => {
  const response = await api.get('/');
  return response.data;
};

export const createExpense = async (expenseData) => {
  const response = await api.post('/', expenseData);
  return response.data;
};

export const uploadInvoice = async (formData) => {
  // Use multipart/form-data for image uploads
  const response = await api.post('/upload-ocr', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateExpense = async (id, expenseData) => {
  const response = await api.put(`/${id}`, expenseData);
  return response.data;
};

export const deleteExpense = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export const getAIInsights = async () => {
  const response = await api.get('/insights');
  return response.data;
};

export default api;
