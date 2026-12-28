import axios from 'axios';

// Normalize base URL to ".../api" so a single client can call /v1/*, /v2/*, etc.
const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_V1_URL ||
  'http://localhost:8080/api';
export const API_ROOT_URL = rawBaseUrl.replace(/\/v\d+\/?$/, '').replace(/\/$/, '');

let defaultApiVersion = 'v1';

export const setApiVersion = (version) => {
  if (version) {
    defaultApiVersion = version.toLowerCase().startsWith('v')
      ? version.toLowerCase()
      : `v${version}`;
  }
};

export const getApiVersion = () => defaultApiVersion;

const api = axios.create({
  baseURL: API_ROOT_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to prepend API version (/v1, /v2, ...) and inject the JWT auth token
api.interceptors.request.use(
  (config) => {
    if (config.url && !/^https?:\/\//i.test(config.url)) {
      const normalized = config.url.startsWith('/') ? config.url : `/${config.url}`;
      const hasVersionPrefix = /^\/v\d+(\/|$)/i.test(normalized);
      if (!hasVersionPrefix) {
        const version = (config.apiVersion || defaultApiVersion).toLowerCase();
        config.url = `/${version}${normalized}`;
      }
    }

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('frontendBootId');
        if (
          window.location.pathname !== '/' &&
          !window.location.pathname.endsWith('/login') &&
          !window.location.pathname.endsWith('/register')
        ) {
          window.location.href = '/';
        }
      }
      return Promise.reject(error.response.data || { message: 'Server error occurred' });
    }
    return Promise.reject({ message: 'Network connection failed' });
  }
);

export default api;
