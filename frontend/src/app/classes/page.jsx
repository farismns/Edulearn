import AppShell from "@/components/layout/AppShell";
import MasterWorkspace from "@/features/shared/MasterWorkspace";

export const metadata = {
  title: "Classes",
  description: "Manage classes and student memberships in EduLearn.",
};

export default function ClassesRoute() {
  return (
    <AppShell>
      <MasterWorkspace type="classes" />
    </AppShell>
  );
}
