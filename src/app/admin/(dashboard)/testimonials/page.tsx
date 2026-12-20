import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ContentList } from "@/components/admin/content-list";
import { ButtonLink } from "@/components/ui/button";
import { permissionStatusLabels } from "@/lib/admin/content-schema";
import { listTestimonialsAdmin } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "Testimonials",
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

async function TestimonialsBody() {
  await requireAdmin();
  const testimonials = await listTestimonialsAdmin();

  return (
    <ContentList
      className="mt-8"
      rows={testimonials.map((testimonial) => ({
        id: testimonial.id,
        href: `/admin/testimonials/${testimonial.id}`,
        title: testimonial.authorName,
        subtitle: [
          testimonial.organisation ?? "No organisation",
          testimonial.projectName ?? testimonial.serviceName ?? "Unlinked",
        ].join(" · "),
        status: testimonial.status,
        meta: `${permissionStatusLabels[testimonial.permissionStatus]} · order ${testimonial.displayOrder}`,
      }))}
      empty={{
        label: "Testimonials",
        title: "No testimonials yet.",
        description:
          "A quote can be stored before permission arrives. Publishing stays blocked until permission is recorded as approved.",
      }}
    />
  );
}

export default function AdminTestimonialsPage() {
  return (
    <>
      <AdminPageHeader
        label="Content"
        title="Testimonials."
        description="Quotes are published only when the record is published and the permission is approved."
        action={<ButtonLink href="/admin/testimonials/new">New testimonial</ButtonLink>}
      />
      <Suspense fallback={<ListFallback />}>
        <TestimonialsBody />
      </Suspense>
    </>
  );
}
