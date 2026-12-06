const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
      cache: "no-store",
    });
  } catch {
    throw new Error("EduLearn could not connect to the server. Check that the API is running and try again.");
  }
  const contentType = response.headers.get("content-type") || "";
  const result = response.status === 204 ? null : contentType.includes("application/json") ? await response.json() : await response.blob();
  if (!response.ok) throw new Error(result?.message || "The request could not be completed.");
  return result;
}

export const jsonBody = (body) => JSON.stringify(body);
