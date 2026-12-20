"use client";

import { useActionState } from "react";
import { updateStatusAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { fieldControlClass } from "@/components/ui/field";
import { idleAdminFormState } from "@/lib/admin/form-state";
import {
  enquiryStatuses,
  statusLabels,
  type EnquiryStatus,
} from "@/lib/admin/enquiry-pipeline";

/**
 * The eight-state pipeline. The select is the whole control: one change, one
 * history row, no drag targets and no hover-only affordance.
 */
export function StatusForm({ enquiryId, status }: { enquiryId: string; status: EnquiryStatus }) {
  const [state, formAction, pending] = useActionState(updateStatusAction, idleAdminFormState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="enquiryId" value={enquiryId} />

      <label htmlFor="enquiry-status" className="text-small font-medium text-ink">
        Move to
      </label>
      <select
        key={status}
        id="enquiry-status"
        name="status"
        defaultValue={status}
        className={`${fieldControlClass} appearance-none pr-9`}
      >
        {enquiryStatuses.map((value) => (
          <option key={value} value={value}>
            {statusLabels[value]}
          </option>
        ))}
      </select>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Update status"}
        </Button>
        <p
          aria-live="polite"
          className={
            state.status === "error"
              ? "text-small text-danger"
              : "text-small text-success"
          }
        >
          {state.status === "idle" ? null : state.message}
        </p>
      </div>
    </form>
  );
}
