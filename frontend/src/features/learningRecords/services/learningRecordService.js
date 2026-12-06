import { apiRequest, jsonBody } from "@/lib/api/client";
export const getLearningRecords = (filters = {}) =>
  apiRequest(
    `/learning-records${Object.keys(filters).length ? `?${new URLSearchParams(filters)}` : ""}`,
  );
export const createLearningRecord = (data) =>
  apiRequest("/learning-records", { method: "POST", body: jsonBody(data) });
export const updateLearningRecord = (id, data) =>
  apiRequest(`/learning-records/${id}`, {
    method: "PATCH",
    body: jsonBody(data),
  });
