"use client";

import { useActionState } from "react";
import { saveProjectAction } from "@/app/admin/content-actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckboxField, TextAreaField, TextField } from "@/components/ui/field";
import { idleContentFormState } from "@/lib/admin/form-state";

/**
 * The project editor. Every field the database stores is here, including the
 * three list fields (one item per line) and the order that drives the public
 * listing. Publishing is a separate control, so saving never implies going live.
 */
export type ProjectFormValues = {
  id?: string;
  name: string;
  slug: string;
  client: string;
  industry: string;
  category: string;
  summary: string;
  challenge: string;
  approach: string;
  solution: string;
  agaRole: string;
  deliverables: string;
  technologyStack: string;
  verifiedOutcomes: string;
  completionYear: string;
  displayOrder: string;
  featured: boolean;
};

export const emptyProjectFormValues: ProjectFormValues = {
  name: "",
  slug: "",
  client: "",
  industry: "",
  category: "",
  summary: "",
  challenge: "",
  approach: "",
  solution: "",
  agaRole: "",
  deliverables: "",
  technologyStack: "",
  verifiedOutcomes: "",
  completionYear: "",
  displayOrder: "0",
  featured: false,
};

export function ProjectForm({
  values,
  mode,
}: {
  values: ProjectFormValues;
  mode: "create" | "edit";
}) {
  const [state, formAction, pending] = useActionState(saveProjectAction, idleContentFormState);
  const errors = state.status === "error" ? (state.errors ?? {}) : {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Name"
          name="name"
          defaultValue={values.name}
          required
          maxLength={160}
          error={errors.name}
        />
        <TextField
          label="Slug"
          name="slug"
          defaultValue={values.slug}
          maxLength={80}
          hint="Leave blank to derive it from the name."
          error={errors.slug}
        />
        <TextField
          label="Client"
          name="client"
          defaultValue={values.client}
          maxLength={120}
          error={errors.client}
        />
        <TextField
          label="Industry"
          name="industry"
          defaultValue={values.industry}
          maxLength={120}
          error={errors.industry}
        />
        <TextField
          label="Category"
          name="category"
          defaultValue={values.category}
          maxLength={120}
          hint="Categories in use become the filters on /work."
          error={errors.category}
        />
        <TextField
          label="Completion year"
          name="completionYear"
          type="number"
          min={1900}
          max={2100}
          defaultValue={values.completionYear}
          error={errors.completionYear}
        />
      </div>

      <TextAreaField
        label="Summary"
        name="summary"
        rows={3}
        defaultValue={values.summary}
        maxLength={400}
        hint="The listing copy. Required before publishing."
        error={errors.summary}
      />

      <TextAreaField
        label="The challenge"
        name="challenge"
        rows={4}
        defaultValue={values.challenge}
        maxLength={4000}
        error={errors.challenge}
      />
      <TextAreaField
        label="The approach"
        name="approach"
        rows={4}
        defaultValue={values.approach}
        maxLength={4000}
        error={errors.approach}
      />
      <TextAreaField
        label="The solution"
        name="solution"
        rows={4}
        defaultValue={values.solution}
        maxLength={4000}
        error={errors.solution}
      />

      <TextField
        label="AGA's role"
        name="agaRole"
        defaultValue={values.agaRole}
        maxLength={200}
        error={errors.agaRole}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <TextAreaField
          label="Deliverables"
          name="deliverables"
          rows={5}
          defaultValue={values.deliverables}
          hint="One per line."
          error={errors.deliverables}
        />
        <TextAreaField
          label="Technology"
          name="technologyStack"
          rows={5}
          defaultValue={values.technologyStack}
          hint="One per line."
          error={errors.technologyStack}
        />
        <TextAreaField
          label="Verified outcomes"
          name="verifiedOutcomes"
          rows={5}
          defaultValue={values.verifiedOutcomes}
          hint="One per line. Only what can be evidenced."
          error={errors.verifiedOutcomes}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Display order"
          name="displayOrder"
          type="number"
          min={0}
          max={999}
          defaultValue={values.displayOrder}
          hint="Lower numbers appear first on /work."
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
          {pending ? "Saving…" : mode === "create" ? "Create project" : "Save project"}
        </Button>
        <ButtonLink href="/admin/projects" variant="ghost">
          Back to projects
        </ButtonLink>
      </div>
    </form>
  );
}

