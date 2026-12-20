"use client";

import { useActionState, useEffect, useRef } from "react";
import { addNoteAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { idleAdminFormState } from "@/lib/admin/form-state";

/**
 * Private notes. The textarea is cleared after a successful save, and the
 * action returns a fixed message, so a failed save cannot echo the note back
 * into a page that might be cached or shared.
 */
export function NoteForm({ enquiryId }: { enquiryId: string }) {
  const [state, formAction, pending] = useActionState(addNoteAction, idleAdminFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="enquiryId" value={enquiryId} />

      <TextAreaField
        label="Add a private note"
        name="note"
        rows={4}
        minLength={2}
        maxLength={2000}
        hint="Only visible here. Never rendered on the public site."
        required
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save note"}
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
