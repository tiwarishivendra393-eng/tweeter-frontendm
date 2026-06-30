import api from "./axios";

export const getSuggestions = () => api.get("/network/suggestions");

export const sendConnection = (userId) => api.post(`/network/connect/${userId}`);

export const acceptConnection = (userId) => api.patch(`/network/connect/${userId}`);

export const getConnections = () => api.get("/network/connections");

export const getPendingRequests = () => api.get("/network/requests");
