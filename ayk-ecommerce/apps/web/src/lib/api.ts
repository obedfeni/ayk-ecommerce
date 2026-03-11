import axios from 'axios';
import { API_URL } from './constants';

export const api = axios.create({ baseURL: API_URL, withCredentials: true });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('ayk_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const csrf = localStorage.getItem('ayk_csrf');
  if (csrf && ['post','put','delete','patch'].includes(config.method || '')) {
    config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ayk_token');
      localStorage.removeItem('ayk_csrf');
    }
    return Promise.reject(err);
  }
);
