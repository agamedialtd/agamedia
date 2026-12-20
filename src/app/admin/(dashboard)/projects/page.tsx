import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ContentList } from "@/components/admin/content-list";
import { ButtonLink } from "@/components/ui/button";
import { listProjectsAdmin } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";

export const metadata = {
  title: "Projects",
  robots: { index: false, follow: false },
};

function ListFallback() {
  return (
    <div aria-hidden className="mt-8 rounded-md border border-line bg-paper p-4">
      <div className="h-11 w-full rounded-sm bg-paper-2" />
      <div className="mt-4 h-px w-full bg-line" />
      <div className="mt-4 h-px w-2/3 bg-line" />
    </div>
  );
}

async function ProjectsBody() {
  await requireAdmin();
  const projects = await listProjectsAdmin();

  return (
    <ContentList
      className="mt-8"
      rows={projects.map((project) => ({
        id: project.id,
        href: `/admin/projects/${project.id}`,
        title: project.name,
        subtitle: `/work/${project.slug}${project.featured ? " · featured" : ""}`,
        status: project.status,
        meta: `${project.mediaCount} ${project.mediaCount === 1 ? "image" : "images"} · ${formatDateTime(project.updatedAt)}`,
      }))}
      empty={{
        label: "Portfolio",
        title: "No projects yet.",
        description: "Create the first project, add imagery, then publish it. Nothing is visible on the site until it is published.",
      }}
    />
  );
}

export default function AdminProjectsPage() {
  return (
    <>
      <AdminPageHeader
        label="Content"
        title="Projects."
        description="The case studies behind /work. Display order decides the listing; publishing decides whether the page exists."
        action={<ButtonLink href="/admin/projects/new">New project</ButtonLink>}
      />
      <Suspense fallback={<ListFallback />}>
        <ProjectsBody />
      </Suspense>
    </>
  );
}
