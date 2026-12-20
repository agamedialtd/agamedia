"use client";

import { useActionState } from "react";
import { saveTestimonialAction } from "@/app/admin/content-actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckboxField, SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { permissionStatuses, permissionStatusLabels } from "@/lib/admin/content-schema";
import { idleContentFormState } from "@/lib/admin/form-state";

/**
 * The testimonial editor. Permission is a field, not a checkbox hidden in a
 * workflow: a published quote without `approved` is refused by the publish
 * action, so the record and the public gate cannot disagree.
 */
export type TestimonialFormValues = {
  id?: string;
  quote: string;
  authorName: string;
  authorRole: string;
  organisation: string;
  projectId: string;
  serviceId: string;
  imagePath: string;
  permissionStatus: string;
  displayOrder: string;
  featured: boolean;
};

export const emptyTestimonialFormValues: TestimonialFormValues = {
  quote: "",
  authorName: "",
  authorRole: "",
  organisation: "",
  projectId: "",
  serviceId: "",
  imagePath: "",
  permissionStatus: "pending",
  displayOrder: "0",
  featured: false,
};

const permissionLabels = permissionStatusLabels;

export function TestimonialForm({
  values,
  mode,
  projects,
  services,
}: {
  values: TestimonialFormValues;
  mode: "create" | "edit";
  projects: Array<{ id: string; name: string; status?: string }>;
  services: Array<{ id: string; name: string }>;
}) {
  const [state, formAction, pending] = useActionState(
    saveTestimonialAction,
    idleContentFormState,
  );
  const errors = state.status === "error" ? (state.errors ?? {}) : {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}
      <input type="hidden" name="imagePath" value={values.imagePath} />

      <TextAreaField
        label="Quote"
        name="quote"
        rows={4}
        defaultValue={values.quote}
        maxLength={1200}
        required
        error={errors.quote}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Author name"
          name="authorName"
          defaultValue={values.authorName}
          maxLength={120}
          required
          error={errors.authorName}
        />
        <TextField
          label="Author role"
          name="authorRole"
          defaultValue={values.authorRole}
          maxLength={120}
          error={errors.authorRole}
        />
        <TextField
          label="Organisation"
          name="organisation"
          defaultValue={values.organisation}
          maxLength={160}
          error={errors.organisation}
        />
        <SelectField
          label="Permission"
          name="permissionStatus"
          defaultValue={values.permissionStatus}
          hint="A quote cannot be published until this says Approved."
          error={errors.permissionStatus}
        >
          {permissionStatuses.map((status) => (
            <option key={status} value={status}>
              {permissionLabels[status] ?? status}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Project"
          name="projectId"
          defaultValue={values.projectId}
          error={errors.projectId}
        >
          <option value="">No project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
              {project.status === "published" ? "" : " (not published)"}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Service"
          name="serviceId"
          defaultValue={values.serviceId}
          error={errors.serviceId}
        >
          <option value="">No service</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Display order"
          name="displayOrder"
          type="number"
          min={0}
          max={999}
          defaultValue={values.displayOrder}
          error={errors.displayOrder}
        />
        <div className="flex items-end">
          <CheckboxField
            label="Featured"
            name="featured"
            defaultChecked={values.featured}
            hint="Available to the home page selection."
          />
        </div>
      </div>

      <p
        aria-live="polite"
        className={state.status === "error" ? "text-small text-danger" : "text-small text-success"}
      >
        {state.status === "idle" ? null : state.message}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create testimonial" : "Save testimonial"}
        </Button>
        <ButtonLink href="/admin/testimonials" variant="ghost">
          Back to testimonials
        </ButtonLink>
      </div>
    </form>
  );
}
