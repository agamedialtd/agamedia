import { FaqList } from "@/components/home-d/faq-list";
import { ContactIconLinks } from "@/components/ui/contact-icons";
import { faqItems } from "@/content/faq";
import { contact, mailtoHref } from "@/lib/contact";

/**
 * The homepage FAQ (29 Dec 2026). The heading column stays server-rendered; the
 * list itself is the client component that keeps one answer open at a time, so
 * the answers remain native `<details>` and only the exclusivity needs state.
 */
export function HomeFaq() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">Questions</p>
          <h2
            id="faq-heading"
            data-reveal=""
            className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
          >
            Straight answers.
          </h2>
          <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-d-muted">
            If something is not answered here, ask us directly and you will get a straight answer
            rather than a brochure.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-[13px] text-d-muted">Ask us directly</span>
            <a
              href={mailtoHref()}
              className="text-[13px] underline decoration-d-line underline-offset-4 transition-colors hover:text-signal"
            >
              {contact.email}
            </a>
            <ContactIconLinks />
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <FaqList items={faqItems} />
        </div>
      </div>
    </section>
  );
}
