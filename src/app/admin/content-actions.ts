"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { revalidateContent } from "@/content/repository";
import {
  isContentStatus,
  parseArticleForm,
  parseMediaAlt,
  parseProjectForm,
  parseTestimonialForm,
} from "@/lib/admin/content-schema";
import {
  createArticle,
  createProject,
  createTestimonial,
  deleteProjectMedia,
  recordUpload,
  setArticleStatus,
  setProjectStatus,
  setTestimonialStatus,
  updateArticle,
  updateProject,
  updateTestimonial,
  type ContentResult,
} from "@/lib/admin/content-mutations";
import type { ContentFormState } from "@/lib/admin/form-state";
import { requireAdminForMutation } from "@/lib/admin/session";
import { mediaStoragePath, validateImageUpload } from "@/lib/media/file-rules";
import { removeUpload, writeUpload } from "@/lib/media/storage";

/**
 * Content Server Actions (Stage 13). Each one re-reads the session, validates
 * its own input, writes through `content-mutations`, and then expires the
 * public cache so the change is visible on the next request.
 *
 * Messages are fixed sentences: no database error and no submitted value is
 * ever returned to the browser.
 */

const sessionExpired: ContentFormState = {
  status: "error",
  message: "Your session has ended. Sign in again.",
};

function valuesFrom(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

function refreshWork(): void {
  revalidateContent();
  revalidatePath("/work", "layout");
  revalidatePath("/");
}

function refreshTestimonials(): void {
  revalidateContent();
  revalidatePath("/");
  revalidatePath("/work", "layout");
  revalidatePath("/solutions", "layout");
}

function refreshInsights(): void {
  revalidateContent();
  revalidatePath("/insights", "layout");
}

function failure(result: Extract<ContentResult, { ok: false }>, subject: string): ContentFormState {
  if (result.code === "duplicate-slug") {
    return { status: "error", message: `That slug is already used by another ${subject}.` };
  }
  if (result.code === "not-found") {
    return { status: "error", message: `That ${subject} no longer exists.` };
  }
  if (result.code === "blocked") {
    return {
      status: "error",
      message: "This cannot be published yet.",
      blockers: result.blockers ?? [],
    };
  }
  return { status: "error", message: `The ${subject} could not be saved. Try again.` };
}

/* ------------------------------------------------------------------ project */

export async function saveProjectAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const parsed = parseProjectForm(valuesFrom(formData));
  if (!parsed.ok) {
    return { status: "error", message: "Check the highlighted fields.", errors: parsed.errors };
  }

  const result = id ? await updateProject(id, parsed.data) : await createProject(parsed.data);
  if (!result.ok) return failure(result, "project");

  refreshWork();
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${result.id}`);

  if (!id) redirect(`/admin/projects/${result.id}?created=1`);
  return { status: "ok", message: "Project saved." };
}

export async function setProjectStatusAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !isContentStatus(status)) {
    return { status: "error", message: "Choose a valid status." };
  }

  const result = await setProjectStatus(id, status);
  if (!result.ok) return failure(result, "project");

  refreshWork();
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${id}`);

  return {
    status: "ok",
    message:
      status === "published"
        ? "Project published."
        : status === "archived"
          ? "Project archived."
          : "Project unpublished.",
  };
}

/* -------------------------------------------------------------- testimonial */

export async function saveTestimonialAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const parsed = parseTestimonialForm(valuesFrom(formData));
  if (!parsed.ok) {
    return { status: "error", message: "Check the highlighted fields.", errors: parsed.errors };
  }

  const result = id
    ? await updateTestimonial(id, parsed.data)
    : await createTestimonial(parsed.data);
  if (!result.ok) return failure(result, "testimonial");

  refreshTestimonials();
  revalidatePath("/admin/testimonials");
  revalidatePath(`/admin/testimonials/${result.id}`);

  if (!id) redirect(`/admin/testimonials/${result.id}?created=1`);
  return { status: "ok", message: "Testimonial saved." };
}

export async function setTestimonialStatusAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !isContentStatus(status)) {
    return { status: "error", message: "Choose a valid status." };
  }

  const result = await setTestimonialStatus(id, status);
  if (!result.ok) return failure(result, "testimonial");

  refreshTestimonials();
  revalidatePath("/admin/testimonials");
  revalidatePath(`/admin/testimonials/${id}`);

  return {
    status: "ok",
    message:
      status === "published"
        ? "Testimonial published."
        : status === "archived"
          ? "Testimonial archived."
          : "Testimonial unpublished.",
  };
}

/* ------------------------------------------------------------------ article */

export async function saveArticleAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const parsed = parseArticleForm(valuesFrom(formData));
  if (!parsed.ok) {
    return { status: "error", message: "Check the highlighted fields.", errors: parsed.errors };
  }

  const result = id ? await updateArticle(id, parsed.data) : await createArticle(parsed.data);
  if (!result.ok) return failure(result, "article");

  refreshInsights();
  revalidatePath("/admin/insights");
  revalidatePath(`/admin/insights/${result.id}`);

  if (!id) redirect(`/admin/insights/${result.id}?created=1`);
  return { status: "ok", message: "Article saved." };
}

export async function setArticleStatusAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !isContentStatus(status)) {
    return { status: "error", message: "Choose a valid status." };
  }

  const result = await setArticleStatus(id, status, new Date());
  if (!result.ok) return failure(result, "article");

  refreshInsights();
  revalidatePath("/admin/insights");
  revalidatePath(`/admin/insights/${id}`);

  return {
    status: "ok",
    message:
      status === "published"
        ? "Article published."
        : status === "archived"
          ? "Article archived."
          : "Article unpublished.",
  };
}

/* -------------------------------------------------------------------- media */

function uploadFailure(reason: string): ContentFormState {
  const messages: Record<string, string> = {
    empty: "Choose an image file.",
    "too-large": "That image is larger than 5MB.",
    "type-not-allowed": "Use a PNG, JPEG or WebP image.",
    "content-mismatch": "That file is not the image type it claims to be.",
    unreadable: "The image could not be read. Try exporting it again.",
  };
  return { status: "error", message: messages[reason] ?? "That image could not be used." };
}

/**
 * One upload path for all three owners. Validation happens on the bytes, the
 * file is written first, and the file is removed again if the database write
 * fails, so a rejected upload never leaves an orphan behind.
 */
export async function uploadMediaAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const kind = String(formData.get("kind") ?? "");
  const ownerId = String(formData.get("ownerId") ?? "");
  if (kind !== "project" && kind !== "testimonial" && kind !== "article") {
    return { status: "error", message: "That upload target is not recognised." };
  }
  if (!ownerId) return { status: "error", message: "Save the record before adding an image." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { status: "error", message: "Choose an image file." };

  const alt = parseMediaAlt(formData.get("altText"));
  if (!alt.ok) {
    return {
      status: "error",
      message: alt.errors.altText ?? "Describe the image for screen readers.",
      errors: alt.errors,
    };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateImageUpload({ declaredType: file.type, bytes });
  if (!validation.ok) return uploadFailure(validation.reason);

  const now = new Date();
  const relativePath = mediaStoragePath({
    id: randomUUID(),
    extension: validation.extension,
    now,
  });

  let url: string | null = null;
  try {
    url = await writeUpload(relativePath, bytes);
  } catch {
    url = null;
  }
  if (!url) return { status: "error", message: "The file could not be stored." };

  const rawOrder = Number(formData.get("displayOrder") ?? 0);
  const recorded = await recordUpload({
    kind,
    ownerId,
    filePath: url,
    fileSize: bytes.length,
    altText: alt.data,
    width: validation.width,
    height: validation.height,
    displayOrder: Number.isFinite(rawOrder) ? Math.max(0, Math.trunc(rawOrder)) : 0,
    now,
  });

  if (!recorded.ok) {
    await removeUpload(url);
    return failure(recorded, kind);
  }

  if (kind === "project") refreshWork();
  else if (kind === "testimonial") refreshTestimonials();
  else refreshInsights();

  revalidatePath(`/admin/${kind === "article" ? "insights" : `${kind}s`}/${ownerId}`);

  return { status: "ok", message: "Image uploaded." };
}

export async function deleteMediaAction(
  _previous: ContentFormState,
  formData: FormData,
): Promise<ContentFormState> {
  if (!(await requireAdminForMutation())) return sessionExpired;

  const mediaId = String(formData.get("mediaId") ?? "");
  const projectId = String(formData.get("projectId") ?? "");
  if (!mediaId) return { status: "error", message: "That image no longer exists." };

  const result = await deleteProjectMedia(mediaId);
  if (!result.ok) return failure(result, "image");

  refreshWork();
  if (projectId) revalidatePath(`/admin/projects/${projectId}`);

  return { status: "ok", message: "Image deleted." };
}


