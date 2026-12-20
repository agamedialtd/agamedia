"use client";

import { useActionState } from "react";
import { archiveEnquiryAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { idleAdminFormState } from "@/lib/admin/form-state";

/**
 * Archiving is irreversible in the interface, so it sits behind a disclosure
 * and a second, explicit button. Nothing happens on one click.
 */
export function ArchiveForm({ enquiryId }: { enquiryId: string }) {
  const [state, formAction, pending] = useActionState(archiveEnquiryAction, idleAdminFormState);

  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-small font-medium text-ink underline underline-offset-4">
        Archive this enquiry
      </summary>

      <form action={formAction} className="mt-3">
        <input type="hidden" name="enquiryId" value={enquiryId} />
        <p className="mb-3 text-small text-muted">
          The enquiry stays in the database and its history is kept.
        </p>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Archiving…" : "Confirm archive"}
        </Button>
        <p
          aria-live="polite"
          className={
            state.status === "error"
              ? "mt-3 text-small text-danger"
              : "mt-3 text-small text-success"
          }
        >
          {state.status === "idle" ? null : state.message}
        </p>
      </form>
    </details>
  );
}
