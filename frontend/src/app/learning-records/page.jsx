import AppShell from "@/components/layout/AppShell";
import ApiWorkspace from "@/features/shared/ApiWorkspace";
export const metadata = { title: "Learning Records" };
export default function Page() {
  return (
    <AppShell>
      <ApiWorkspace type="learning-records" />
    </AppShell>
  );
}
