import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ProjectForm, emptyProjectFormValues } from "@/components/admin/project-form";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "New project",
  robots: { index: false, follow: false },
};

async function NewProjectBody() {
  await requireAdmin();

  return (
    <div className="mt-8 max-w-3xl rounded-md border border-line bg-paper p-5 sm:p-6">
      <ProjectForm mode="create" values={emptyProjectFormValues} />
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <>
      <AdminPageHeader
        label="Projects"
        title="New project."
        description="Saved as a draft. Imagery and publishing come after the record exists."
      />
      <Suspense fallback={null}>
        <NewProjectBody />
      </Suspense>
    </>
  );
}
