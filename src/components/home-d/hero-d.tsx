import Link from "next/link";
import { HeroEyebrow } from "@/components/home-d/hero-eyebrow";
import { HeroLogoRotator } from "@/components/home-d/hero-logos";
import { ContactIconLinks } from "@/components/ui/contact-icons";
import { MagneticArrow } from "@/components/ui/magnetic-arrow";
import { resolveClients } from "@/content/clients";

/**
 * Homepage hero (29 Dec 2026). Left-aligned and oversized, because the first
 * screen has one job: say what AGA does, who it helps and how to start. The
 * three answers sit beside the statement as a hairline list rather than a
 * paragraph, so a visitor can read them in one pass on a phone.
 *
 * Two changes in this pass: a client mark now turns over inside the headline
 * itself (after "easier to"), and the printed WhatsApp number is gone — calling
 * or messaging is two icon buttons with the number in their accessible names.
 */
export function HomeHero() {
  const logos = resolveClients()
    .filter((client) => client.logoPath !== null)
    .map((client) => ({ key: client.key, name: client.name, logoPath: client.logoPath as string }));

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-10 md:px-8 md:pt-20 md:pb-14">
      <HeroEyebrow />

      <h1 className="mt-6 max-w-[17ch] text-[clamp(2.6rem,7.4vw,6rem)] leading-[0.92] font-medium tracking-[-0.045em] text-balance">
        Digital work that makes a business{" "}
        <span className="text-signal">
          easier to <HeroLogoRotator logos={logos} /> find, buy from and run
        </span>
        .
      </h1>

      <div className="mt-10 grid gap-10 border-t border-d-line pt-8 md:mt-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <p className="max-w-[46ch] text-[17px] leading-relaxed md:text-[18px]">
            AGA Media is a business growth and innovation company. We find out what is holding your
            business back, then build the website, product or system that changes it.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/start-a-project"
              className="inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
            >
              Start a project
            </Link>
            <Link
              href="/work"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-d-line bg-white px-6 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
            >
              See our work <MagneticArrow />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-[13px] text-d-muted">Prefer to talk first?</span>
            <ContactIconLinks />
          </div>
        </div>

        <dl className="flex flex-col lg:col-span-6 lg:col-start-7">
          {[
            { label: "What we build", value: "Websites, apps and business systems" },
            { label: "Who it is for", value: "New and growing businesses and organisations" },
            { label: "How it starts", value: "A short enquiry, then a conversation" },
          ].map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-[8rem_1fr] items-baseline gap-4 border-b border-d-line py-4 first:border-t sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                {item.label}
              </dt>
              <dd className="text-[15px] leading-snug text-d-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
