// import axios from 'axios';
// import { API_URL, LEGACY_API_URL } from '../lib/utils';

// const api = axios.create({
//   baseURL: API_URL,
//   withCredentials: true,
// });

// const legacyApi = axios.create({
//   baseURL: LEGACY_API_URL,
//   withCredentials: true,
// });

// const getStoredAuth = () => {
//   try {
//     const raw = localStorage.getItem('agrimind_auth');
//     console.log(raw,"raw")
//     return raw ? JSON.parse(raw) : null;
//   } catch {
//     return null;
//   }
// };

// api.interceptors.request.use((config) => {
//   const auth = getStoredAuth();
//   if (auth?.accessToken) {
//     config.headers.Authorization = `Bearer ${auth.accessToken}`;
//   }
//   return config;
// });

// api.interceptors.response.use(
//   (res) => res,
//   async (error) => {
//     const original = error.config;
//     const auth = getStoredAuth();

//     if (error.response?.status === 401 && auth?.refreshToken && !original._retry) {
//       original._retry = true;
//       try {
//         const { data } = await axios.post(`${API_URL}/auth/refresh`, {
//           refreshToken: auth.refreshToken,
//         });
//         const newAuth = { ...auth, ...data.data };
//         localStorage.setItem('agrimind_auth', JSON.stringify(newAuth));
//         original.headers.Authorization = `Bearer ${newAuth.accessToken}`;
//         return api(original);
//       } catch {
//         localStorage.removeItem('agrimind_auth');
//         localStorage.removeItem('user');
//         window.location.href = '/ulogin';
//       }
//     }
//     return Promise.reject(error);
//   }
// );

// export { api, legacyApi, getStoredAuth };
// export default api;
import axios from "axios";
import { API_URL, LEGACY_API_URL } from "../lib/utils";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

const legacyApi = axios.create({
  baseURL: LEGACY_API_URL,
  withCredentials: true,
});

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem("agrimind_auth");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

api.interceptors.request.use((config) => {
  const auth = getStoredAuth();

  if (auth?.accessToken) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }

  return config;
});

// ------------------------------
// Refresh Queue
// ------------------------------

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;
    const auth = getStoredAuth();

    if (
      error.response?.status !== 401 ||
      !auth?.refreshToken ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Already refreshing?
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((accessToken) => {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      const { data } = await axios.post(`${API_URL}/auth/refresh`, {
        refreshToken: auth.refreshToken,
      });

      const newAuth = {
        ...auth,
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
      };

      localStorage.setItem(
        "agrimind_auth",
        JSON.stringify(newAuth)
      );

      processQueue(null, newAuth.accessToken);

      originalRequest.headers.Authorization =
        `Bearer ${newAuth.accessToken}`;

      return api(originalRequest);

    } catch (err) {

      processQueue(err);

      localStorage.removeItem("agrimind_auth");
      localStorage.removeItem("user");

      window.location.href = "/ulogin";

      return Promise.reject(err);

    } finally {

      isRefreshing = false;

    }
  }
);

export { api, legacyApi, getStoredAuth };

export default api;