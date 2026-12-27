import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { aboutBlocks, founder, values } from "@/content/about";
import { serviceCategories } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "AGA Media is a business technology studio: the problem first, the technology second. Founder-led and deliberately small.",
  path: "/about",
});

const kicker = "font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase";
const band = "border-y border-d-line bg-d-wash";

/**
 * Direction D about page (Stage 18C): one centred statement, then the studio
 * blocks on alternating bands, the values as rules, the founder when a portrait
 * exists (it self-hides, D17), and the blue CTA panel that closes the site.
 */
export default function AboutPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
        <p className={`text-center ${kicker}`}>About AGA</p>
        <h1
          data-reveal=""
          className="mx-auto mt-5 max-w-[22ch] text-center text-d-display text-balance"
        >
          The problem first, the technology second.
        </h1>
        <p className="mx-auto mt-6 max-w-[56ch] text-center text-[15px] leading-relaxed text-d-muted">
          AGA Media is a business technology studio. We work on the commercial problem before
          anything gets built: what the business is trying to do, and what is currently in the way.
        </p>
        <p className="mx-auto mt-4 max-w-[56ch] text-center text-[13px] leading-relaxed text-d-muted">
          Strategy, design and technology, used together on four kinds of work:{" "}
          {serviceCategories.map((category) => category.name.toLowerCase()).join(", ")}.
        </p>
      </section>

      {aboutBlocks.map((block, index) => (
        <section key={block.id} className={index % 2 === 0 ? band : undefined}>
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <p className={kicker}>{block.label}</p>
            <div className="mx-auto mt-10 grid max-w-[1000px] gap-8 lg:grid-cols-[1fr_1.1fr]">
              <h2 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.12] font-medium tracking-[-0.02em] text-balance">
                {block.title}
              </h2>
              <div className="max-w-[52ch]">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-[15px] leading-relaxed text-d-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {values.length > 0 ? (
        <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className={`text-center ${kicker}`}>Values</p>
          <ul className="mx-auto mt-10 grid max-w-[1000px] gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <li
                key={value}
                className="rounded-2xl border border-d-line bg-white p-6 text-[15px] leading-relaxed"
              >
                {value}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {founder ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <p className={`text-center ${kicker}`}>The founder</p>
            <div className="mx-auto mt-10 grid max-w-[1000px] gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <Image
                  src={founder.imagePath}
                  alt={`Portrait of ${founder.name}`}
                  width={founder.imageWidth}
                  height={founder.imageHeight}
                  sizes="(max-width: 1024px) 100vw, 420px"
                  loading="lazy"
                  className="h-auto w-full rounded-[28px] border border-d-line object-cover"
                />
                <p className="mt-4 text-[15px] font-medium">{founder.name}</p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {founder.role}
                </p>
              </div>
              <div className="max-w-[52ch]">
                <p className="text-[clamp(1.2rem,1.9vw,1.5rem)] leading-snug font-medium tracking-[-0.01em]">
                  {founder.motto}
                </p>
                {founder.story.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-[15px] leading-relaxed text-d-muted">
                    {paragraph}
                  </p>
                ))}
                {founder.experience.length > 0 ? (
                  <ul className="mt-6 flex flex-col gap-2">
                    {founder.experience.map((item) => (
                      <li key={item} className="border-t border-d-line pt-3 text-[14px]">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <div className="rounded-[32px] bg-signal px-6 py-14 text-center text-white md:px-10 md:py-20">
          <h2 className="mx-auto max-w-[24ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
            A conversation about the business, not the website.
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/85">
            Tell us what the business is trying to achieve and what is currently in the way. The
            recommendation follows the problem.
          </p>
          <Link
            href="/start-a-project"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-medium text-d-ink"
          >
            Start a project <span aria-hidden className="ml-1">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
