import api from "./axios";
import axios from "axios";

export const getFeed = (page = 1, limit = 10, topic = "") =>
  api.get("/posts/feed", {
    params: { page, limit, ...(topic ? { topic } : {}) },
  });

export const createPost = (data) => api.post("/posts", data);

export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const token = localStorage.getItem("token");
  return axios
    .post("/api/posts/upload", formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data)
    .catch((err) => {
      const data = err.response?.data;
      throw new Error(
        data?.errors?.length > 0
          ? data.errors.join(". ")
          : data?.message || err.message || "Upload failed"
      );
    });
};

export const likePost = (postId) => api.post(`/posts/${postId}/like`);

export const commentOnPost = (postId, text) =>
  api.post(`/posts/${postId}/comment`, { text });

export const repostPost = (postId) => api.post(`/posts/${postId}/repost`);

export const sendPost = (postId, conversationId) =>
  api.post(`/posts/${postId}/send`, { conversationId });
