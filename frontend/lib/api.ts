import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/v1/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
  getMe: () => api.get('/auth/me'),
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
};

// Workouts API
export const workoutsAPI = {
  getAll: (params?: any) => api.get('/workouts', { params }),
  getById: (id: string) => api.get(`/workouts/${id}`),
  create: (data: any) => api.post('/workouts', data),
  update: (id: string, data: any) => api.patch(`/workouts/${id}`, data),
  delete: (id: string) => api.delete(`/workouts/${id}`),
  clone: (id: string) => api.post(`/workouts/${id}/clone`),
  publish: (id: string) => api.post(`/workouts/${id}/publish`),
};

// Exercises API
export const exercisesAPI = {
  getAll: (params?: any) => api.get('/exercises', { params }),
  getById: (id: string) => api.get(`/exercises/${id}`),
  create: (data: any) => api.post('/exercises', data),
  update: (id: string, data: any) => api.patch(`/exercises/${id}`, data),
  delete: (id: string) => api.delete(`/exercises/${id}`),
};

// Workout Logs API
export const logsAPI = {
  getAll: (params?: any) => api.get('/logs', { params }),
  getById: (id: string) => api.get(`/logs/${id}`),
  create: (data: any) => api.post('/logs', data),
  update: (id: string, data: any) => api.patch(`/logs/${id}`, data),
  delete: (id: string) => api.delete(`/logs/${id}`),
};

// Goals API
export const goalsAPI = {
  getAll: (params?: any) => api.get('/goals', { params }),
  getById: (id: string) => api.get(`/goals/${id}`),
  create: (data: any) => api.post('/goals', data),
  update: (id: string, data: any) => api.patch(`/goals/${id}`, data),
  delete: (id: string) => api.delete(`/goals/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getSummary: (params?: any) => api.get('/analytics/summary', { params }),
  getProgress: (goalId: string) => api.get('/analytics/progress', { params: { goalId } }),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params?: any) => api.get('/notifications', { params }),
  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
};

