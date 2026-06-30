import api from "./axios";

export const getSavedItems = () => api.get("/saved");

export const toggleSavedPost = (postId) => api.post(`/saved/posts/${postId}`);

export const toggleSavedJob = (jobId) => api.post(`/saved/jobs/${jobId}`);
