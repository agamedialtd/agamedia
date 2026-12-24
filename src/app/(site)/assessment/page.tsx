import type { Metadata } from "next";
import { Assessment } from "@/components/assessment/assessment";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Business assessment",
  description:
    "A short, preliminary assessment: choose the problem holding the business back, answer a few follow-ups and see which of the four categories of work fits closest. No contact details required.",
  path: "/assessment",
});

const notes = [
  "No contact details, no account and no email gate.",
  "A preliminary direction rather than an audit: it reflects only the answers you give here.",
  "Taking it further with us is your choice, not a condition of seeing the result.",
];

/**
 * Direction D assessment (Stage 18D): the same shell as start-a-project — one
 * centred statement, notes beside the card-framed tool. The result renders
 * before anything is asked of the visitor (D21).
 */
export default function AssessmentPage() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
        Business assessment
      </p>
      <h1 className="mx-auto mt-5 max-w-[20ch] text-center text-d-display text-balance">
        Find out where the business is stuck.
      </h1>

      <div className="mx-auto mt-12 grid max-w-[1100px] gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[16px] leading-relaxed text-d-muted">
            Choose the problem that fits best, then answer two or three follow-ups. The result
            appears immediately, before anything is asked of you.
          </p>
          <ul className="mt-8 flex flex-col gap-4 border-t border-d-line pt-6 text-[14px] leading-relaxed text-d-muted">
            {notes.map((note) => (
              <li key={note} className="flex items-start gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />
                <span className="min-w-0">{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[28px] border border-d-line bg-d-surface p-5 sm:p-8 md:p-10">
          <Assessment />
        </div>
      </div>
    </section>
  );
}
