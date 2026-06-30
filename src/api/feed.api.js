import api from "./axios";

export const getTrending = () => api.get("/feed/trending");

export const getNews = () => api.get("/feed/news");

export const getNotifications = () => api.get("/notifications");

export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`);
