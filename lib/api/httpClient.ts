import axios from "axios";

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
});

// token cache
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;

  if (typeof window !== "undefined") {
    if (token) {
      window.localStorage.setItem("smart_parking_token", token);
    } else {
      window.localStorage.removeItem("smart_parking_token");
    }
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;

  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem("smart_parking_token");
    if (stored) {
      accessToken = stored;
      return stored;
    }
  }

  return null;
}

// adiciona Authorization automaticamente
http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
