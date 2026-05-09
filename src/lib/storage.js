const ACCESS_TOKEN_KEY = "zcms_access_token";
const REFRESH_TOKEN_KEY = "zcms_refresh_token";
const USER_KEY = "zcms_user";

const isBrowser = () => typeof window !== "undefined";

export const getAccessToken = () =>
  (isBrowser() ? window.localStorage.getItem(ACCESS_TOKEN_KEY) : null);

export const setAccessToken = (token) => {
  if (!isBrowser()) return;
  if (token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
};

export const getRefreshToken = () =>
  (isBrowser() ? window.localStorage.getItem(REFRESH_TOKEN_KEY) : null);

export const setRefreshToken = (token) => {
  if (!isBrowser()) return;
  if (token) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

export const getStoredUser = () => {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export const setStoredUser = (user) => {
  if (!isBrowser()) return;
  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(USER_KEY);
  }
};

export const clearStoredAuth = () => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
};
