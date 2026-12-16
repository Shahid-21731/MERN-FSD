import axios from 'axios';

const axiosClient = axios.create({ baseURL: '/api' });

// The provider registers the handler so the API layer does not depend on React.
let onSessionExpired;
export function setSessionExpiredHandler(handler) { onSessionExpired = handler; }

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
