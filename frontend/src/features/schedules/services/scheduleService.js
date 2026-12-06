import { apiRequest, jsonBody } from "@/lib/api/client";
export const getSchedules = (filters = {}) =>
  apiRequest(
    `/schedules${Object.keys(filters).length ? `?${new URLSearchParams(filters)}` : ""}`,
  );
export const createSchedule = (data) =>
  apiRequest("/schedules", { method: "POST", body: jsonBody(data) });
export const updateSchedule = (id, data) =>
  apiRequest(`/schedules/${id}`, { method: "PATCH", body: jsonBody(data) });
export const deleteSchedule = (id) =>
  apiRequest(`/schedules/${id}`, { method: "DELETE" });
