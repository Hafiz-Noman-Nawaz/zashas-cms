import axios from "axios";

import { getAccessToken } from "./storage";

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
  error.details = err.response?.data?.details || null;
  throw error;
};

const request = async (method, path, body, options = {}) => {
  const useCache = method === "GET" && options.cache !== false;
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
    handleError(err);
  }
};

export const api = {
  get: (path, options) => request("GET", path, undefined, options),
  post: (path, body, options) => request("POST", path, body, options),
  put: (path, body, options) => request("PUT", path, body, options),
  del: (path, options) => request("DELETE", path, undefined, options),
  upload: (path, formData, options) =>
    request("POST", path, formData, { ...options, isForm: true }),
  clearCache
};
