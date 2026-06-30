import api from "./axios";

export const getJobs = (page = 1, limit = 50) =>
  api.get("/jobs", { params: { page, limit } });

export const createJob = (data) => api.post("/jobs", data);

export const getMyJobs = () => api.get("/jobs/mine");

export const getReceivedApplications = () => api.get("/jobs/received-applications");

export const updateReceivedApplication = (applicationId, data) =>
  api.patch(`/jobs/applications/${applicationId}`, data);

export const applyToJob = (jobId) => api.post(`/jobs/${jobId}/apply`);

export const getAppliedJobs = () => api.get("/jobs/applied");
