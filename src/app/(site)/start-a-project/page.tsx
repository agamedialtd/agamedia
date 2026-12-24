import type { Metadata } from "next";
import { DiscoveryForm } from "@/components/enquiry/discovery-form";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description:
    "The discovery conversation: contact, the business, the situation, the need and the outcome.",
  path: "/start-a-project",
});

const notes = [
  "We read every enquiry and reply with a clear next step.",
  "Nothing is shared with anyone else, and nothing is published.",
  "Budget and timeline questions are optional.",
];

/**
 * Direction D start-a-project (Stage 18D): one centred statement, the card-framed
 * form, and progress as a thin blue line inside `DiscoveryForm`.
 */
export default function StartAProjectPage() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
        Start a project
      </p>
      <h1 className="mx-auto mt-5 max-w-[18ch] text-center text-d-display text-balance">
        Tell us what the business is trying to do.
      </h1>

      <div className="mx-auto mt-12 grid max-w-[1100px] gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[16px] leading-relaxed text-d-muted">
            Five short steps: who you are, the business, the situation, what it needs and what
            success looks like. You review everything before it is sent.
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
          <DiscoveryForm />
        </div>
      </div>
    </section>
  );
}
