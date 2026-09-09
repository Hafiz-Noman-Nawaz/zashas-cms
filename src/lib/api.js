import axios from "axios";

import { getAccessToken, getRefreshToken, setAccessToken, clearStoredAuth } from "./storage";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

const cacheStore = new Map();
const DEFAULT_CACHE_TTL = 30000;

const getCacheKey = (method, path) => `${method}:${path}`;

const readCache = (key) => {
  const entry = cacheStore.get(key);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt && entry.expiresAt < Date.now()) {
    cacheStore.delete(key);
    return null;
  }
  return entry.value;
};

const writeCache = (key, value, ttl) => {
  const expiresAt = ttl > 0 ? Date.now() + ttl : null;
  cacheStore.set(key, { value, expiresAt });
};

const clearCache = () => {
  cacheStore.clear();
};

const buildConfig = (options = {}) => {
  const { headers = {}, auth = true, isForm = false } = options;
  const finalHeaders = { ...headers };

  if (!isForm) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  return { headers: finalHeaders };
};

const handleError = (err) => {
  const message =
    err.response?.data?.message || err.message || "Request failed";
  const error = new Error(message);
  error.status = err.response?.status || 500;
  error.details = err.response?.data?.details || null;
  throw error;
};

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const request = async (method, path, body, options = {}, isRetry = false) => {
  const opts = options || {};
  const useCache = method === "GET" && opts.cache !== false;
  const cacheKey = useCache ? getCacheKey(method, path) : null;

  if (useCache && cacheKey) {
    const cached = readCache(cacheKey);
    if (cached) {
      return cached;
    }
  }

  try {
    const config = buildConfig(options);
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      ...config
    });
    const data = response.data;

    if (useCache && cacheKey) {
      const cacheTtl =
        typeof options.cacheTtl === "number"
          ? options.cacheTtl
          : DEFAULT_CACHE_TTL;
      if (cacheTtl > 0) {
        writeCache(cacheKey, data, cacheTtl);
      }
    }

    if (method !== "GET") {
      clearCache();
    }

    return data;
  } catch (err) {
    const status = err.response?.status;
    // Attempt automatic refresh if 401, not already retrying, and path is not login/refresh
    if (status === 401 && !isRetry && !path.includes("/auth/")) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        if (!isRefreshing) {
          isRefreshing = true;
          try {
            const refreshRes = await apiClient.post("/auth/refresh-token", { refreshToken });
            const newAccessToken = refreshRes.data?.data?.accessToken;
            if (newAccessToken) {
              setAccessToken(newAccessToken);
              processQueue(null, newAccessToken);
              isRefreshing = false;
              return request(method, path, body, options, true);
            }
          } catch (refreshErr) {
            processQueue(refreshErr, null);
            isRefreshing = false;
            clearStoredAuth();
            if (typeof window !== "undefined") {
              window.location.href = "/login";
            }
            handleError(err);
          }
        } else {
          // Wait for the in-flight refresh to resolve
          return new Promise((resolve, reject) => {
            failedQueue.push({
              resolve: () => resolve(request(method, path, body, options, true)),
              reject: (e) => reject(e)
            });
          });
        }
      }
    }

    handleError(err);
  }
};

export const api = {
  get: (path, options) => request("GET", path, undefined, options),
  post: (path, body, options) => request("POST", path, body, options),
  put: (path, body, options) => request("PUT", path, body, options),
  patch: (path, body, options) => request("PATCH", path, body, options),
  del: (path, options) => request("DELETE", path, undefined, options),
  upload: (path, formData, options) =>
    request("POST", path, formData, { ...options, isForm: true }),
  clearCache
};
