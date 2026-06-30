import api from "./axios";

export const getUser = (userId) => api.get(`/users/${userId}`);

export const updateUser = (userId, data) => api.put(`/users/${userId}`, data);

export const searchUsers = (q) => api.get("/users/search", { params: { q } });
