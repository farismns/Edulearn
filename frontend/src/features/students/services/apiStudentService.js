import { apiRequest } from "@/lib/api/client";

export async function getAllStudents() {
  const first = await apiRequest("/students?limit=10&page=1");
  const pages = first.data?.pagination?.totalPages ?? 1;
  if (pages <= 1) return first.data?.students ?? [];
  const remaining = await Promise.all(
    Array.from({ length: pages - 1 }, (_, index) =>
      apiRequest(`/students?limit=10&page=${index + 2}`),
    ),
  );
  return [
    ...(first.data?.students ?? []),
    ...remaining.flatMap((result) => result.data?.students ?? []),
  ];
}
