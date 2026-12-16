import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'https://mern-fsd-vtd4.onrender.com/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onSessionExpired;

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

axiosClient.interceptors.response.use(
  response => response,
  error => {
    const config = error.config || {};

    if (error.response?.status === 401 && !config.skipSessionExpiry) {
      onSessionExpired?.();
    }

    return Promise.reject(error);
  },
);

export default axiosClient;