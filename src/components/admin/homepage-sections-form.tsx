"use client";

import { useActionState } from "react";
import { setHomepageSectionsAction } from "@/app/admin/settings-actions";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/field";
import { idleAdminFormState } from "@/lib/admin/form-state";
import type { HomepageSections } from "@/content/site-settings";

/**
 * The homepage switches. Two checkboxes and one save button: no drag targets,
 * no auto-save, and the result is announced in a fixed sentence.
 */
export function HomepageSectionsForm({ sections }: { sections: HomepageSections }) {
  const [state, formAction, pending] = useActionState(setHomepageSectionsAction, idleAdminFormState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <CheckboxField
        id="home-testimonials"
        name="testimonials"
        label="Testimonial band"
        hint="The quote above the insights, when a published and approved quote exists."
        defaultChecked={sections.testimonials}
      />
      <CheckboxField
        id="home-insights"
        name="insights"
        label="Insights row"
        hint="Three recent articles with their cover images. Hidden while fewer than three are published."
        defaultChecked={sections.insights}
      />

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Saving…" : "Save homepage"}
        </Button>
        <p
          aria-live="polite"
          className={state.status === "error" ? "text-small text-danger" : "text-small text-success"}
        >
          {state.status === "idle" ? null : state.message}
        </p>
      </div>
    </form>
  );
}
