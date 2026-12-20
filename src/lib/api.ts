import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(async (config) => {
  try {
    const res = await fetch("/api/token", { credentials: "include" });
    if (res.ok) {
      const { token } = await res.json();
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // token না পেলে বিনা header-এ যাবে, server 401 দেবে
  }
  return config;
});