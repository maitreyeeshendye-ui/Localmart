import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Temporary user ID – mapping to Tanmayi's _id if exists, otherwise a placeholder
// In a real app, this would come from localStorage/Session after login
export const getCurrentUserId = () => {
  return '69db774b855dbff02a961069';
};

export default api;
