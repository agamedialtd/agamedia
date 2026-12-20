"use client";

import { useActionState } from "react";
import { saveArticleAction } from "@/app/admin/content-actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { idleContentFormState } from "@/lib/admin/form-state";

/**
 * The article editor. The body is restricted markdown-lite (D11): `##` and
 * `###` headings, `-` and `1.` lists, paragraphs, `**bold**` and `code`. Raw
 * HTML is rendered as text, so there is no sanitiser to forget.
 */
export type ArticleFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  seoTitle: string;
  seoDescription: string;
  coverImagePath: string;
};

export const emptyArticleFormValues: ArticleFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  seoTitle: "",
  seoDescription: "",
  coverImagePath: "",
};

export function ArticleForm({
  values,
  mode,
}: {
  values: ArticleFormValues;
  mode: "create" | "edit";
}) {
  const [state, formAction, pending] = useActionState(saveArticleAction, idleContentFormState);
  const errors = state.status === "error" ? (state.errors ?? {}) : {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}
      <input type="hidden" name="coverImagePath" value={values.coverImagePath} />

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Title"
          name="title"
          defaultValue={values.title}
          required
          maxLength={200}
          error={errors.title}
        />
        <TextField
          label="Slug"
          name="slug"
          defaultValue={values.slug}
          maxLength={80}
          hint="Leave blank to derive it from the title."
          error={errors.slug}
        />
        <TextField
          label="Category"
          name="category"
          defaultValue={values.category}
          maxLength={80}
          error={errors.category}
        />
        <TextField
          label="SEO title"
          name="seoTitle"
          defaultValue={values.seoTitle}
          maxLength={70}
          hint="Up to 70 characters. Falls back to the title."
          error={errors.seoTitle}
        />
      </div>

      <TextAreaField
        label="Excerpt"
        name="excerpt"
        rows={3}
        defaultValue={values.excerpt}
        maxLength={400}
        hint="The listing copy. Required before publishing."
        error={errors.excerpt}
      />

      <TextAreaField
        label="SEO description"
        name="seoDescription"
        rows={2}
        defaultValue={values.seoDescription}
        maxLength={160}
        hint="Up to 160 characters. Falls back to the excerpt."
        error={errors.seoDescription}
      />

      <TextAreaField
        label="Body"
        name="content"
        rows={16}
        defaultValue={values.content}
        maxLength={40000}
        hint="Markdown-lite: ## and ### headings, - and 1. lists, **bold**, `code`. HTML is shown as text."
        error={errors.content}
      />

      <p
        aria-live="polite"
        className={state.status === "error" ? "text-small text-danger" : "text-small text-success"}
      >
        {state.status === "idle" ? null : state.message}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create article" : "Save article"}
        </Button>
        <ButtonLink href="/admin/insights" variant="ghost">
          Back to insights
        </ButtonLink>
      </div>
    </form>
  );
}
