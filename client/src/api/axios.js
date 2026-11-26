import axios from 'axios';

// Create a pre-configured Axios client instance using the backend base URL from environment variables
// This centralizes network configurations so endpoints only need relative paths
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Request Interceptor: Automatically attaches JWT bearer token from localStorage to every outgoing request
// This ensures protected backend routes can verify authentication without manual header configuration per call
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Listens for 401 Unauthorized responses to clear expired or invalid sessions
// Automatically clears local storage and sends the user back to the login page
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login if user is not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
