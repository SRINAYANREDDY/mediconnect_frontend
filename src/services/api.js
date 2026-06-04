import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('mc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mc_token');
      localStorage.removeItem('mc_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── AUTH ──────────────────────────────────────────────
export const authAPI = {
  register:       (data) => API.post('/auth/register', data),
  login:          (data) => API.post('/auth/login', data),
  getMe:          ()     => API.get('/auth/me'),
  updateProfile:  (data) => API.put('/auth/update-profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
  verifyAadhaar:  (data) => API.post('/auth/verify-aadhaar', data),
};

// ── REPORTS ───────────────────────────────────────────
export const reportsAPI = {
  upload:     (formData) => API.post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll:     (params)   => API.get('/reports', { params }),
  getOne:     (id)       => API.get(`/reports/${id}`),
  getTrend:   (param)    => API.get(`/reports/trends/${param}`),
  delete:     (id)       => API.delete(`/reports/${id}`),
};

// ── CONSULTATIONS ─────────────────────────────────────
export const consultationsAPI = {
  getDoctors: (params) => API.get('/consultations/doctors', { params }),
  book:       (data)   => API.post('/consultations/book', data),
  getAll:     (params) => API.get('/consultations', { params }),
  cancel:     (id, reason) => API.put(`/consultations/${id}/cancel`, { reason }),
  rate:       (id, data)   => API.post(`/consultations/${id}/rate`, data),
};

// ── VACCINATIONS ──────────────────────────────────────
export const vaccinationsAPI = {
  getAll: ()     => API.get('/vaccinations'),
  add:    (data) => API.post('/vaccinations', data),
  delete: (id)   => API.delete(`/vaccinations/${id}`),
};

// ── MEDICINES ─────────────────────────────────────────
export const medicinesAPI = {
  search:           (params) => API.get('/medicines', { params }),
  checkInteraction: (data)   => API.post('/medicines/interaction-check', data),
};

// ── COMMUNITY ─────────────────────────────────────────
export const communityAPI = {
  getAll:     (params) => API.get('/community', { params }),
  createPost: (data)   => API.post('/community', data),
  like:       (id)     => API.put(`/community/${id}/like`),
  comment:    (id, text) => API.post(`/community/${id}/comment`, { text }),
};

// ── NEWS & MISC ───────────────────────────────────────
export const miscAPI = {
  getNews:     () => API.get('/news'),
  getHospitals:() => API.get('/hospitals/nearby'),
};

export default API;
