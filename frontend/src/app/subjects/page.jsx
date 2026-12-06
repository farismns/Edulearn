import AppShell from "@/components/layout/AppShell";
import MasterWorkspace from "@/features/shared/MasterWorkspace";

export const metadata = {
  title: "Subjects",
  description: "Manage subjects in EduLearn.",
};

export default function SubjectsRoute() {
  return (
    <AppShell>
      <MasterWorkspace type="subjects" />
    </AppShell>
  );
}
