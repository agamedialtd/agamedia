import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import {
  TestimonialForm,
  emptyTestimonialFormValues,
} from "@/components/admin/testimonial-form";
import { listProjectChoices, listServiceChoices } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "New testimonial",
  robots: { index: false, follow: false },
};

async function NewTestimonialBody() {
  await requireAdmin();
  const [projects, services] = await Promise.all([listProjectChoices(), listServiceChoices()]);

  return (
    <div className="mt-8 max-w-3xl rounded-md border border-line bg-paper p-5 sm:p-6">
      <TestimonialForm
        mode="create"
        values={emptyTestimonialFormValues}
        projects={projects}
        services={services}
      />
    </div>
  );
}

export default function NewTestimonialPage() {
  return (
    <>
      <AdminPageHeader
        label="Testimonials"
        title="New testimonial."
        description="Saved as a draft. Permission and publishing are separate decisions."
      />
      <Suspense fallback={null}>
        <NewTestimonialBody />
      </Suspense>
    </>
  );
}
