import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sf_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 refresh flow cleanly
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = localStorage.getItem('sf_refresh_token');
      if (refreshToken && !originalRequest.url.includes('/auth/')) {
        originalRequest._retry = true;
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          localStorage.setItem('sf_token', data.accessToken);
          if (data.refreshToken) {
            localStorage.setItem('sf_refresh_token', data.refreshToken);
          }
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('sf_token');
          localStorage.removeItem('sf_refresh_token');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
};

export const foodApi = {
  getAll: (params) => api.get('/foods', { params }),
  getById: (id) => api.get(`/foods/${id}`),
  create: (data) => api.post('/admin/foods', data),
  update: (id, data) => api.put(`/admin/foods/${id}`, data),
  remove: (id) => api.delete(`/admin/foods/${id}`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/admin/categories', data),
  update: (id, data) => api.put(`/admin/categories/${id}`, data),
  remove: (id) => api.delete(`/admin/categories/${id}`),
};

export const cartApi = {
  get: () => api.get('/cart'),
  add: (foodId, quantity = 1) => api.post('/cart/add', { foodId, quantity }),
  update: (foodId, quantity) => api.put('/cart/update', { foodId, quantity }),
  remove: (id) => api.delete(`/cart/remove/${id}`),
};

export const orderApi = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getAllAdmin: () => api.get('/admin/orders'),
  updateStatus: (id, status, note) =>
    api.put(`/admin/orders/${id}/status`, { status, note }),
};

export const paymentApi = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  getHistory: () => api.get('/payments/history'),
};

export const invoiceApi = {
  download: (orderId) =>
    api.get(`/invoices/${orderId}/download`, { responseType: 'blob' }),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getReports: () => api.get('/admin/reports'),
  getCustomers: () => api.get('/admin/customers'),
  toggleCustomerStatus: (id, active) =>
    api.put(`/admin/customers/${id}/status`, { active }),
};

export const trackingApi = {
  getByOrder: (orderId) => api.get(`/tracking/${orderId}`),
  updateStatus: (orderId, status, note) =>
    api.put(`/tracking/${orderId}/status`, { status, note }),
  updateLocation: (data) => api.post('/tracking/location', data),
};

export default api;
