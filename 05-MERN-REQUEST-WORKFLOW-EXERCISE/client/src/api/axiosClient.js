import axios from "axios";

// One axios instance. baseURL is the relative /api path: the Vite dev proxy locally
// and the Vercel rewrite in production forward it to Express, so the cookie is first-party.
const client = axios.create({ baseURL: "/api" });

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

// 401s from these calls are normal and must not trigger a redirect (avoids a redirect loop).
const SKIP_URLS = ["/auth/login", "/auth/register", "/auth/logout"];

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const cfg = error.config || {};
    const skip = cfg.skipAuthRedirect || SKIP_URLS.some((p) => (cfg.url || "").includes(p));
    if (error.response?.status === 401 && !skip && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export const NETWORK_MESSAGE = "Cannot reach the server. Please try again.";

// Turns any axios error into { status, message, errors }.
export const getErrorInfo = (error) => {
  if (!error.response) return { status: null, message: NETWORK_MESSAGE, errors: [] };
  const data = typeof error.response.data === "object" && error.response.data ? error.response.data : {};
  // The dev proxy / Vercel answer 502, 503 or 504 with no JSON when the backend is down or asleep.
  if ([502, 503, 504].includes(error.response.status) && !data.message) {
    return { status: null, message: NETWORK_MESSAGE, errors: [] };
  }
  return {
    status: error.response.status,
    message: data.message || "Something went wrong. Please try again.",
    errors: Array.isArray(data.errors) ? data.errors : [],
  };
};

export default client;
