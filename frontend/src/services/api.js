import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Sensors API
export const sensorsAPI = {
  getAll: () => api.get('/sensors'),
  getById: (id) => api.get(`/sensors/${id}`),
  create: (data) => api.post('/sensors', data),
  update: (id, data) => api.put(`/sensors/${id}`, data),
  delete: (id) => api.delete(`/sensors/${id}`),
};

// Calibration Reports API
export const calibrationReportsAPI = {
  getAll: () => api.get('/calibration-reports'),
  getById: (id) => api.get(`/calibration-reports/${id}`),
  create: (data) => api.post('/calibration-reports', data),
  update: (id, data) => api.put(`/calibration-reports/${id}`, data),
  delete: (id) => api.delete(`/calibration-reports/${id}`),
};

// Lab Equipment API
export const labEquipmentAPI = {
  getAll: () => api.get('/lab-equipment'),
  getById: (id) => api.get(`/lab-equipment/${id}`),
  create: (data) => api.post('/lab-equipment', data),
  update: (id, data) => api.put(`/lab-equipment/${id}`, data),
  delete: (id) => api.delete(`/lab-equipment/${id}`),
};

// Responsibles API
export const responsiblesAPI = {
  getAll: () => api.get('/responsibles'),
  getById: (id) => api.get(`/responsibles/${id}`),
  create: (data) => api.post('/responsibles', data),
  update: (id, data) => api.put(`/responsibles/${id}`, data),
  delete: (id) => api.delete(`/responsibles/${id}`),
};

// Calibration Coefficients API
export const coefficientsAPI = {
  getByReportId: (reportId) => api.get(`/calibration-coefficients/report/${reportId}`),
  create: (data) => api.post('/calibration-coefficients', data),
  update: (id, data) => api.put(`/calibration-coefficients/${id}`, data),
  delete: (id) => api.delete(`/calibration-coefficients/${id}`),
};

// Calibration Measurements API
export const measurementsAPI = {
  getByReportId: (reportId) => api.get(`/calibration-measurements/report/${reportId}`),
  create: (data) => api.post('/calibration-measurements', data),
  createBulk: (data) => api.post('/calibration-measurements/bulk', data),
  update: (id, data) => api.put(`/calibration-measurements/${id}`, data),
  delete: (id) => api.delete(`/calibration-measurements/${id}`),
};

// Report References API
export const referencesAPI = {
  getByReportId: (reportId) => api.get(`/report-references/report/${reportId}`),
  create: (data) => api.post('/report-references', data),
  update: (id, data) => api.put(`/report-references/${id}`, data),
  delete: (id) => api.delete(`/report-references/${id}`),
};

export default api;
