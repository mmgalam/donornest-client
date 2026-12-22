import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(async (config) => {
  if (typeof window === "undefined") return config;

  try {
    const res = await fetch("/api/token", {
      credentials: "include",
      cache: "no-store",
    });

    if (res.ok) {
      const data = (await res.json()) as { token?: string };
      if (data.token) {
        config.headers.Authorization = `Bearer ${data.token}`;
      }
    }
  } catch {
    // token না পেলে বিনা header-এ যাবে, server 401 দেবে
  }

  return config;
});
