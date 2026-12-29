import type { Metadata } from "next";
import { DiscoveryForm } from "@/components/enquiry/discovery-form";
import { ContactIconLinks } from "@/components/ui/contact-icons";
import { pageMetadata } from "@/lib/metadata";
import { contact, mailtoHref } from "@/lib/contact";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description:
    "Eight short questions about you, your business and what you need. Most answers are choices, and nothing is sent until you review it.",
  path: "/start-a-project",
});

/**
 * The enquiry page (29 Dec 2026). The form carries its own progress and
 * numbering, so the page is one centred column with a short promise above it
 * and the two direct routes to the same people beside it — someone who would
 * rather message than fill a form is not forced through it.
 */
export default function StartAProjectPage() {
  return (
    <section className="mx-auto w-full max-w-[880px] px-5 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24">
      <p className="font-mono text-[10px] tracking-[0.22em] text-d-muted uppercase">
        Start a project
      </p>
      <h1 className="mt-5 text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance">
        A few questions, then a conversation.
      </h1>
      <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-d-muted">
        Eight short questions, mostly choices, about you and what you need. You can go back and
        change any answer, and nothing is sent until you review it.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-d-muted">
        <span>Rather not use the form?</span>
        <a
          href={mailtoHref()}
          className="font-medium text-d-ink underline decoration-d-line underline-offset-4 transition-colors hover:text-signal"
        >
          {contact.email}
        </a>
        <ContactIconLinks />
      </div>

      <div className="mt-9 rounded-[28px] border border-d-line bg-d-surface p-5 sm:p-8 md:p-10">
        <DiscoveryForm />
      </div>
    </section>
  );
}
