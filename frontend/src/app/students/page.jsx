import AppShell from "@/components/layout/AppShell";
import MasterWorkspace from "@/features/shared/MasterWorkspace";

export const metadata = {
  title: "Students",
  description: "Manage student information in EduLearn.",
};

export default function StudentsRoute() {
  return (
    <AppShell>
      <MasterWorkspace type="students" />
    </AppShell>
  );
}
