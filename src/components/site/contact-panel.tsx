import Link from "next/link";
import { ContactIconLinks } from "@/components/ui/contact-icons";
import { contact, mailtoHref, whatsappHref } from "@/lib/contact";

/**
 * The closing contact panel (29 Dec 2026). Used by the homepage, the About page
 * and a case study, so the ways to reach the company are identical everywhere
 * and there is one call to action rather than a series of them.
 *
 * The phone number is no longer printed as a link: the email address stays
 * readable (it is the slower, more formal route), and calling or messaging are
 * two 44px icon buttons whose accessible names carry the number.
 */
export function ContactPanel({
  heading = "Tell us what you are trying to do.",
  body = "The enquiry takes a few minutes and asks only what we need to reply usefully. Prefer to talk? Use any of the links beside this.",
}: {
  heading?: string;
  body?: string;
}) {
  return (
    <section
      aria-labelledby="contact-heading"
      className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-8 md:pb-24"
    >
      <div className="rounded-[28px] bg-d-ink px-6 py-12 text-white md:rounded-[32px] md:px-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h2
              id="contact-heading"
              data-reveal=""
              className="max-w-[16ch] text-[clamp(2.1rem,4.8vw,3.8rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
            >
              {heading}
            </h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-white/70">{body}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/start-a-project"
                className="inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
              >
                Start a project
              </Link>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-[13px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
              >
                Message on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div data-reveal="" className="border-t border-white/15 pt-4 pb-4">
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
                Email
              </p>
              <a
                href={mailtoHref()}
                className="mt-1 block text-[17px] break-all text-white decoration-white/30 underline-offset-4 hover:underline md:text-[19px]"
              >
                {contact.email}
              </a>
            </div>
            <div className="flex items-center justify-between gap-4 border-y border-white/15 py-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
                  Call or message
                </p>
                <p className="mt-1 text-[14px] text-white/70">Fastest way to reach us</p>
              </div>
              <ContactIconLinks tone="light" size="lg" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


