import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setProjectStatusAction } from "@/app/admin/content-actions";
import { AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";
import { ContentStatusControls } from "@/components/admin/content-status-controls";
import { MediaDeleteForm, MediaUploadForm } from "@/components/admin/media-forms";
import { ProjectForm } from "@/components/admin/project-form";
import { Tag } from "@/components/ui/tag";
import { contentStatusLabels } from "@/lib/admin/content-schema";
import { getProjectForEdit } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";

export const metadata = {
  title: "Edit project",
  robots: { index: false, follow: false },
};

function EditFallback() {
  return (
    <div aria-hidden className="mt-8 rounded-md border border-line bg-paper p-6">
      <div className="h-8 w-64 rounded-xs bg-paper-2" />
      <div className="mt-6 h-px w-full bg-line" />
      <div className="mt-6 h-px w-2/3 bg-line" />
    </div>
  );
}

async function ProjectBody({
  params,
}: {
  params: PageProps<"/admin/projects/[id]">["params"];
}) {
  const { id } = await params;
  await requireAdmin();

  const record = await getProjectForEdit(id);
  if (!record) notFound();

  const { project, media } = record;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <AdminPageHeader
        label="Project"
        title={project.name}
        description="The record, its imagery and its publication state."
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tag tone={project.status === "published" ? "signal" : "neutral"}>
          {contentStatusLabels[project.status]}
        </Tag>
        <p className="font-mono text-label uppercase text-muted">
          Updated {formatDateTime(project.updatedAt)}
        </p>
        {project.status === "published" ? (
          <Link
            href={`/work/${project.slug}`}
            className="text-small text-ink underline underline-offset-4"
          >
            View on the site
          </Link>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <AdminPanel title="Project" description="Saved as it is. Publishing is separate.">
          <ProjectForm
            mode="edit"
            values={{
              id: project.id,
              name: project.name,
              slug: project.slug,
              client: project.client ?? "",
              industry: project.industry ?? "",
              category: project.category ?? "",
              summary: project.summary ?? "",
              challenge: project.challenge ?? "",
              approach: project.approach ?? "",
              solution: project.solution ?? "",
              agaRole: project.agaRole ?? "",
              deliverables: project.deliverables.join("\n"),
              technologyStack: project.technologyStack.join("\n"),
              verifiedOutcomes: project.verifiedOutcomes.join("\n"),
              completionYear: project.completionYear === null ? "" : String(project.completionYear),
              displayOrder: String(project.displayOrder),
              featured: project.featured,
            }}
          />
        </AdminPanel>

        <div className="flex flex-col gap-6">
          <AdminPanel
            title="Publishing"
            description="Publishing puts the case study on /work and makes its URL live."
          >
            <ContentStatusControls
              id={project.id}
              status={project.status}
              action={setProjectStatusAction}
              subject="project"
            />
          </AdminPanel>

          <AdminPanel
            title="Imagery"
            description="Images need alt text and known dimensions, so the listing never shifts."
          >
            {media.length === 0 ? (
              <p className="text-small text-muted">
                No images yet. The listing will show a typographic card until one is added.
              </p>
            ) : (
              <ul className="flex flex-col gap-6">
                {media.map((item) => (
                  <li key={item.id}>
                    <div className="overflow-hidden rounded-sm border border-line bg-paper-2">
                      <Image
                        src={item.filePath}
                        alt={item.altText}
                        width={item.width ?? 1200}
                        height={item.height ?? 800}
                        sizes="(max-width: 1024px) 100vw, 420px"
                        className="h-auto w-full"
                      />
                    </div>
                    <p className="mt-2 text-small text-ink">{item.altText}</p>
                    <p className="mt-1 font-mono text-label uppercase text-muted">
                      Order {item.displayOrder} · {item.width ?? "?"}×{item.height ?? "?"}
                    </p>
                    <MediaDeleteForm mediaId={item.id} projectId={project.id} />
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 border-t border-line pt-6">
              <MediaUploadForm kind="project" ownerId={project.id} showOrder />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetailPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <>
      <Link
        href="/admin/projects"
        className="inline-flex min-h-11 items-center text-small text-muted underline underline-offset-4 hover:text-ink"
      >
        ← All projects
      </Link>
      <Suspense fallback={<EditFallback />}>
        <ProjectBody params={params} />
      </Suspense>
    </>
  );
}
