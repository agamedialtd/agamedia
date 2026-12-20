"use client";

import { useActionState, useEffect, useRef } from "react";
import { deleteMediaAction, uploadMediaAction } from "@/app/admin/content-actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { idleContentFormState } from "@/lib/admin/form-state";

/**
 * Upload form for one owner. The browser's `accept` is a convenience only: the
 * action re-checks the declared type, the signature, the size and the
 * dimensions, and refuses anything it cannot measure.
 */
export function MediaUploadForm({
  kind,
  ownerId,
  showOrder = false,
}: {
  kind: "project" | "testimonial" | "article";
  ownerId: string;
  showOrder?: boolean;
}) {
  const [state, formAction, pending] = useActionState(uploadMediaAction, idleContentFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="ownerId" value={ownerId} />

      <div className="flex flex-col gap-2">
        <label htmlFor="media-file" className="text-small font-medium text-ink">
          Image
        </label>
        <input
          id="media-file"
          name="file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          required
          className="w-full min-w-0 max-w-full text-small text-ink file:mr-3 file:cursor-pointer file:rounded-xs file:border file:border-line-strong file:bg-paper-2 file:px-3 file:py-2 file:text-small file:text-ink"
        />
        <p className="text-small text-muted">
          PNG, JPEG or WebP, up to 5MB. Width and height are read from the file itself.
        </p>
      </div>

      <TextField
        label="Alt text"
        name="altText"
        required
        maxLength={200}
        hint="What the image shows, for screen readers. Required before it can be published."
      />

      {showOrder ? (
        <TextField
          label="Display order"
          name="displayOrder"
          type="number"
          min={0}
          max={999}
          defaultValue={0}
          hint="Lower numbers appear first."
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Uploading…" : "Upload image"}
        </Button>
        <p
          aria-live="polite"
          className={
            state.status === "error" ? "text-small text-danger" : "text-small text-success"
          }
        >
          {state.status === "idle" ? null : state.message}
        </p>
      </div>
    </form>
  );
}

/** Deleting imagery is destructive, so it is behind a disclosure and a confirm. */
export function MediaDeleteForm({
  mediaId,
  projectId,
}: {
  mediaId: string;
  projectId: string;
}) {
  const [state, formAction, pending] = useActionState(deleteMediaAction, idleContentFormState);

  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-muted underline underline-offset-4">
        Delete image
      </summary>
      <p className="mt-2 text-small text-muted">
        This removes the row and the stored file. It cannot be undone.
      </p>
      <form action={formAction} className="mt-2">
        <input type="hidden" name="mediaId" value={mediaId} />
        <input type="hidden" name="projectId" value={projectId} />
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Deleting…" : "Confirm delete"}
        </Button>
      </form>
      <p
        aria-live="polite"
        className={state.status === "error" ? "mt-2 text-small text-danger" : "mt-2 text-small text-success"}
      >
        {state.status === "idle" ? null : state.message}
      </p>
    </details>
  );
}
