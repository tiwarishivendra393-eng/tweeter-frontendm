import api from "./axios";

export const getStats = () => api.get("/admin/stats");

export const getUsers = (params) => api.get("/admin/users", { params });
export const getUser = (id) => api.get(`/admin/users/${id}`);
export const createUser = (data) => api.post("/admin/users", data);
export const updateUser = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

export const getPosts = (params) => api.get("/admin/posts", { params });
export const getPost = (id) => api.get(`/admin/posts/${id}`);
export const createPost = (data) => api.post("/admin/posts", data);
export const updatePost = (id, data) => api.put(`/admin/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/admin/posts/${id}`);

export const getJobs = (params) => api.get("/admin/jobs", { params });
export const getJob = (id) => api.get(`/admin/jobs/${id}`);
export const createJob = (data) => api.post("/admin/jobs", data);
export const updateJob = (id, data) => api.put(`/admin/jobs/${id}`, data);
export const deleteJob = (id) => api.delete(`/admin/jobs/${id}`);

export const getMessages = (params) => api.get("/admin/messages", { params });
export const getMessage = (id) => api.get(`/admin/messages/${id}`);
export const createMessage = (data) => api.post("/admin/messages", data);
export const updateMessage = (id, data) => api.put(`/admin/messages/${id}`, data);
export const deleteMessage = (id) => api.delete(`/admin/messages/${id}`);

export const getNotifications = (params) =>
  api.get("/admin/notifications", { params });
export const createNotification = (data) => api.post("/admin/notifications", data);
export const updateNotification = (id, data) =>
  api.patch(`/admin/notifications/${id}`, data);
export const deleteNotification = (id) => api.delete(`/admin/notifications/${id}`);

export const getNews = (params) => api.get("/admin/news", { params });
export const createNews = (data) => api.post("/admin/news", data);
export const updateNews = (id, data) => api.put(`/admin/news/${id}`, data);
export const deleteNews = (id) => api.delete(`/admin/news/${id}`);

export const getTrending = (params) => api.get("/admin/trending", { params });
export const createTrending = (data) => api.post("/admin/trending", data);
export const updateTrending = (id, data) => api.put(`/admin/trending/${id}`, data);
export const deleteTrending = (id) => api.delete(`/admin/trending/${id}`);

export const getConnections = (params) => api.get("/admin/connections", { params });
export const updateConnection = (id, data) =>
  api.patch(`/admin/connections/${id}`, data);
export const deleteConnection = (id) => api.delete(`/admin/connections/${id}`);

export const getApplications = (params) =>
  api.get("/admin/applications", { params });
export const updateApplication = (id, data) =>
  api.patch(`/admin/applications/${id}`, data);
export const deleteApplication = (id) => api.delete(`/admin/applications/${id}`);
