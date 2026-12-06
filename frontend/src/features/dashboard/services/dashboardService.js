import { apiRequest } from "@/lib/api/client";
export const getDashboard = () => apiRequest("/dashboard");
