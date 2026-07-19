import axios from "axios";

// In production set VITE_API_URL to the deployed backend origin
// (e.g. https://tweeter-backend.onrender.com). Locally it can be left
// unset so requests fall back to "/api" and use the Vite dev proxy.
const API_ORIGIN = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: API_ORIGIN + "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const NETWORK_MESSAGE =
  "Cannot reach the server. Make sure the backend is running, then try again.";

function toErrorMessage(error) {
  if (!error.response) {
    if (
      error.code === "ECONNABORTED" ||
      error.message?.toLowerCase().includes("timeout")
    ) {
      return "The server took too long to respond. Please try again.";
    }
    return NETWORK_MESSAGE;
  }

  const data = error.response?.data;
  if (data?.errors?.length > 0) return data.errors.join(". ");
  return data?.message || error.message || "Request failed";
}

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const config = error.config || {};
    const status = error.response?.status;
    const isNetwork = !error.response;
    const isRetryableStatus = status >= 500 && status < 600;
    const shouldRetry =
      (isNetwork || isRetryableStatus) &&
      config.method === "post" &&
      typeof config.url === "string" &&
      config.url.includes("/auth/") &&
      !config.__retryCount;

    if (shouldRetry) {
      config.__retryCount = 1;
      await new Promise((r) => setTimeout(r, 1200));
      return api.request(config);
    }

    return Promise.reject(new Error(toErrorMessage(error)));
  }
);

export default api;
