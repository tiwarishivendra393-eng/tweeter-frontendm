import axios from "axios";

// In production set VITE_API_URL to the deployed backend origin
// (e.g. https://tweeter-backend.onrender.com). Locally it can be left
// unset so requests fall back to "/api" and use the Vite dev proxy.
const API_ORIGIN = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: API_ORIGIN + "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const data = error.response?.data;
    const message =
      data?.errors?.length > 0
        ? data.errors.join(". ")
        : data?.message || error.message || "Request failed";
    return Promise.reject(new Error(message));
  }
);

export default api;
