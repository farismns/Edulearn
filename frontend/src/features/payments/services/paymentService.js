import { apiRequest, jsonBody } from "@/lib/api/client";
export const getPayments = (filters = {}) =>
  apiRequest(
    `/payments${Object.keys(filters).length ? `?${new URLSearchParams(filters)}` : ""}`,
  );
export const createPayment = (data) =>
  apiRequest("/payments", { method: "POST", body: jsonBody(data) });
export const updatePayment = (id, data) =>
  apiRequest(`/payments/${id}`, { method: "PATCH", body: jsonBody(data) });
