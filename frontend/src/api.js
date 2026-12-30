import axios from 'axios';

// Base URL for API calls
const API_BASE_URL = import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'studentToken';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const isSignedIn = () => Boolean(sessionStorage.getItem(TOKEN_KEY));

export const signIn = async (username, password) => {
  const { data } = await api.post('/auth/login', { username, password });
  sessionStorage.setItem(TOKEN_KEY, data.token);
};

export const signOut = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event('signed-out'));
};

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && isSignedIn()) signOut();
  return Promise.reject(error);
});

// API functions for student operations
export const studentAPI = {
  // Get all students
  getAllStudents: () => api.get('/students'),
  
  // Get student by ID
  getStudentById: (id) => api.get(`/students/${id}`),
  
  // Create new student
  createStudent: (studentData) => api.post('/students', studentData),
  
  // Update student
  updateStudent: (id, studentData) => api.put(`/students/${id}`, studentData),
  
  // Delete student
  deleteStudent: (id) => api.delete(`/students/${id}`),
  
  // Search students
  searchStudents: (query) => api.get(`/students/search/${encodeURIComponent(query)}`),
};

export default api;
