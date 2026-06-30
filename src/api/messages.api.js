import api from "./axios";

export const getConversations = () => api.get("/conversations");

export const getUnreadCount = () => api.get("/conversations/unread-count");

export const getMessages = (conversationId, page = 1) =>
  api.get(`/conversations/${conversationId}/messages`, { params: { page } });

export const sendMessage = (conversationId, text) =>
  api.post(`/conversations/${conversationId}/messages`, { text });

export const createConversation = (participantId) =>
  api.post("/conversations", { participantId });
