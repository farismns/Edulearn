import AppShell from "@/components/layout/AppShell";
import ApiWorkspace from "@/features/shared/ApiWorkspace";
export const metadata = { title: "Schedules" };
export default function Page() {
  return (
    <AppShell>
      <ApiWorkspace type="schedules" />
    </AppShell>
  );
}
