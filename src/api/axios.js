import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

const authClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// ---- Access token management ----
let currentAccessToken = '';
export function setApiAccessToken(token) {
  currentAccessToken = token || '';
}

// Updater callback supplied by AuthProvider to sync refreshed token -> context
let contextAccessTokenUpdater = null;
export function registerAccessTokenUpdater(fn) {
  contextAccessTokenUpdater = typeof fn === 'function' ? fn : null;
}

// Logout handler supplied by AuthProvider (calls useLogout)
let logoutHandler = null;
export function registerLogoutHandler(fn) {
  logoutHandler = typeof fn === 'function' ? fn : null;
}

// Request interceptor attaches Authorization
api.interceptors.request.use(
  (config) => {
    if (currentAccessToken && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${currentAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor for 401 & refresh ----
let isRefreshing = false;
let pendingQueue = [];

function processQueue(error, newToken) {
  pendingQueue.forEach(({ resolve, reject, originalRequest }) => {
    if (error) {
      reject(error);
    } else {
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        resolve(api(originalRequest));
      } else {
        reject(new Error('No new access token provided'));
      }
    }
  });
  pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    // Conditions to attempt refresh:
    // - 401
    // - not already retried
    // - not the refresh endpoint itself (avoid loops)
    if (
      status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject, originalRequest });
        });
      }

      isRefreshing = true;

      try {
        const refreshRes = await authClient.get('/auth/refresh'); // GET as you configured
        const newAccessToken = refreshRes.data?.accessToken;

        if (!newAccessToken) {
          throw new Error('No accessToken in refresh response');
        }

        setApiAccessToken(newAccessToken);
        if (contextAccessTokenUpdater) {
            contextAccessTokenUpdater(newAccessToken);
        }

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshErr) {
        // Refresh failed: clear token and trigger logout
        setApiAccessToken('');
        if (contextAccessTokenUpdater) contextAccessTokenUpdater('');
        if (logoutHandler) logoutHandler();

        processQueue(refreshErr, null);
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export { api, authClient };