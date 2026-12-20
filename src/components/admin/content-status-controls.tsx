"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { ContentStatus } from "@/lib/admin/content-schema";
import { idleContentFormState, type ContentFormState } from "@/lib/admin/form-state";

type StatusAction = (
  previous: ContentFormState,
  formData: FormData,
) => Promise<ContentFormState>;

/**
 * Publish, unpublish, archive and restore for one record. One form, one action,
 * and the clicked button carries the target status, so there is no hidden
 * second code path per transition.
 *
 * Publishing is allowed to fail: the action returns the blockers, and they are
 * listed here rather than swallowed.
 */
export function ContentStatusControls({
  id,
  status,
  action,
  subject,
}: {
  id: string;
  status: ContentStatus;
  action: StatusAction;
  subject: string;
}) {
  const [state, formAction, pending] = useActionState(action, idleContentFormState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={id} />

      <div className="flex flex-wrap items-center gap-2">
        {status === "published" ? (
          <Button type="submit" name="status" value="draft" variant="secondary" disabled={pending}>
            Unpublish
          </Button>
        ) : (
          <Button type="submit" name="status" value="published" disabled={pending}>
            Publish
          </Button>
        )}

        {status === "archived" ? (
          <Button type="submit" name="status" value="draft" variant="secondary" disabled={pending}>
            Restore to draft
          </Button>
        ) : null}
      </div>

      {status !== "archived" ? (
        <details>
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-muted underline underline-offset-4">
            Archive this {subject}
          </summary>
          <p className="mt-2 text-small text-muted">
            Archiving hides it from the public site and keeps the record and its history.
          </p>
          <Button
            type="submit"
            name="status"
            value="archived"
            variant="secondary"
            disabled={pending}
            className="mt-3"
          >
            Confirm archive
          </Button>
        </details>
      ) : null}

      <p
        aria-live="polite"
        className={state.status === "error" ? "text-small text-danger" : "text-small text-success"}
      >
        {state.status === "idle" ? null : state.message}
      </p>

      {state.status === "error" && state.blockers && state.blockers.length > 0 ? (
        <ul className="flex list-disc flex-col gap-1 pl-5 text-small text-danger">
          {state.blockers.map((blocker) => (
            <li key={blocker}>{blocker}</li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
