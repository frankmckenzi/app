import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auth
export const requestOTP = (email) => api.post('/auth/otp', { email });
export const verifyOTP = (email, otp) => api.post('/auth/verify', { email, otp });
export const getMe = () => api.get('/me');

// Projects
export const getProjects = () => api.get('/projects');
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.patch(`/projects/${id}`, data);

// Survey
export const createSurvey = (projectId, data) => api.post(`/projects/${projectId}/survey`, data);
export const getSurvey = (projectId) => api.get(`/projects/${projectId}/survey`);

// Recommendations
export const generateRecommendations = (projectId) => api.post(`/projects/${projectId}/recommendations/generate`);
export const getRecommendations = (projectId) => api.get(`/projects/${projectId}/recommendations`);

// Plants
export const getPlants = (params) => api.get('/plants', { params });
export const getPlant = (id) => api.get(`/plants/${id}`);

// Plan
export const createPlan = (projectId, data) => api.post(`/projects/${projectId}/plan`, data);
export const getPlan = (projectId) => api.get(`/projects/${projectId}/plan`);

// BOM
export const generateBOM = (projectId) => api.post(`/projects/${projectId}/bom/generate`);
export const getBOM = (projectId) => api.get(`/projects/${projectId}/bom`);

// PDF Export
export const exportPDF = (projectId) => {
  return api.get(`/projects/${projectId}/export/pdf`, {
    responseType: 'blob'
  });
};
