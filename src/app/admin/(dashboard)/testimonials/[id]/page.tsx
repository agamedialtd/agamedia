import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setTestimonialStatusAction } from "@/app/admin/content-actions";
import { AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";
import { ContentStatusControls } from "@/components/admin/content-status-controls";
import { MediaUploadForm } from "@/components/admin/media-forms";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { Tag } from "@/components/ui/tag";
import {
  contentStatusLabels,
  permissionStatusLabels,
} from "@/lib/admin/content-schema";
import {
  getTestimonialForEdit,
  listProjectChoices,
  listServiceChoices,
} from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "Edit testimonial",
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

async function TestimonialBody({
  params,
}: {
  params: PageProps<"/admin/testimonials/[id]">["params"];
}) {
  const { id } = await params;
  await requireAdmin();

  const [record, projects, services] = await Promise.all([
    getTestimonialForEdit(id),
    listProjectChoices(),
    listServiceChoices(),
  ]);

  if (!record) notFound();

  return (
    <div className="mt-6 flex flex-col gap-6">
      <AdminPageHeader
        label="Testimonial"
        title={record.authorName}
        description={record.organisation ?? "No organisation recorded."}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tag tone={record.status === "published" ? "signal" : "neutral"}>
          {contentStatusLabels[record.status]}
        </Tag>
        <Tag tone={record.permissionStatus === "approved" ? "signal" : "neutral"}>
          Permission: {permissionStatusLabels[record.permissionStatus]}
        </Tag>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <AdminPanel title="Testimonial" description="The quote and its attribution.">
          <TestimonialForm
            mode="edit"
            projects={projects}
            services={services}
            values={{
              id: record.id,
              quote: record.quote,
              authorName: record.authorName,
              authorRole: record.authorRole ?? "",
              organisation: record.organisation ?? "",
              projectId: record.projectId ?? "",
              serviceId: record.serviceId ?? "",
              imagePath: record.imagePath ?? "",
              permissionStatus: record.permissionStatus,
              displayOrder: String(record.displayOrder),
              featured: record.featured,
            }}
          />
        </AdminPanel>

        <div className="flex flex-col gap-6">
          <AdminPanel
            title="Publishing"
            description="Needs the quote, the author's name and approved permission."
          >
            <ContentStatusControls
              id={record.id}
              status={record.status}
              action={setTestimonialStatusAction}
              subject="testimonial"
            />
          </AdminPanel>

          <AdminPanel
            title="Photograph"
            description="Optional. Replacing it removes the previous file."
          >
            {record.imagePath ? (
              <div className="flex items-center gap-4">
                <Image
                  src={record.imagePath}
                  alt={`Portrait of ${record.authorName}`}
                  width={160}
                  height={160}
                  sizes="160px"
                  className="size-20 rounded-xs border border-line object-cover"
                />
                <p className="font-mono text-label uppercase break-all text-muted">
                  {record.imagePath}
                </p>
              </div>
            ) : (
              <p className="text-small text-muted">No photograph. The quote renders without one.</p>
            )}

            <div className="mt-6 border-t border-line pt-6">
              <MediaUploadForm kind="testimonial" ownerId={record.id} />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialDetailPage({
  params,
}: PageProps<"/admin/testimonials/[id]">) {
  return (
    <>
      <Link
        href="/admin/testimonials"
        className="inline-flex min-h-11 items-center text-small text-muted underline underline-offset-4 hover:text-ink"
      >
        ← All testimonials
      </Link>
      <Suspense fallback={<EditFallback />}>
        <TestimonialBody params={params} />
      </Suspense>
    </>
  );
}
