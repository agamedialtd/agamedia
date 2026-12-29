import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { aboutBlocks, founder, leadershipNote, values } from "@/content/about";
import { serviceCategories } from "@/content/services";
import { ContactPanel } from "@/components/site/contact-panel";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "AGA Media is a business growth and innovation company combining strategy, design and technology. We understand the problem before recommending the technology.",
  path: "/about",
});

/**
 * About page, reworked 29 Dec 2026. The company is the subject: who it is, why
 * it exists, what it believes and how it works, then what it can do, and only
 * then the founder — as Leadership, not as the whole identity. The copy makes no
 * claim about team size, offices or history beyond the year the company was
 * founded, which the founder supplied in his own words.
 */
export default function AboutPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-14 md:px-8 md:pt-20 md:pb-16">
        <p className="font-mono text-[10px] tracking-[0.22em] text-d-muted uppercase">
          About AGA Media
        </p>
        <h1
          data-reveal=""
          className="mt-6 max-w-[18ch] text-[clamp(2.5rem,6.4vw,5rem)] leading-[0.93] font-medium tracking-[-0.045em] text-balance"
        >
          A business growth and innovation company.
        </h1>

        <div className="mt-9 grid gap-8 border-t border-d-line pt-7 md:grid-cols-12 md:gap-6">
          <p className="md:col-span-6 max-w-[54ch] text-[17px] leading-relaxed md:text-[18px]">
            We bring strategy, design and technology together so businesses can solve the problems
            that hold them back — and end up with something customers can use and the team can run.
          </p>
          <dl className="md:col-span-5 md:col-start-8">
            {[
              { label: "Founded", value: "2021" },
              { label: "Disciplines", value: "Strategy, design, technology" },
              { label: "Typical clients", value: "Businesses, membership bodies, organisations" },
            ].map((fact) => (
              <div
                key={fact.label}
                className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-b border-d-line py-3 first:border-t"
              >
                <dt className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {fact.label}
                </dt>
                <dd className="text-[14px] leading-snug">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {aboutBlocks.map((block, index) => (
        <section
          key={block.id}
          className={index % 2 === 0 ? "border-y border-d-line bg-d-wash" : undefined}
        >
          <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-5 py-16 md:grid-cols-12 md:px-8 md:py-20">
            <div
              className={index % 2 === 0 ? "md:col-span-5" : "md:col-span-5 md:col-start-8"}
              data-reveal=""
            >
              <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
                {block.label}
              </p>
              <h2 className="mt-4 max-w-[20ch] text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.02] font-medium tracking-[-0.035em] text-balance">
                {block.title}
              </h2>
            </div>
            <div
              data-reveal="slide"
              className={
                index % 2 === 0
                  ? "md:col-span-6 md:col-start-7"
                  : "md:col-span-6 md:col-start-1 md:row-start-1"
              }
            >
              {block.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 max-w-[58ch] text-[16px] leading-relaxed text-d-muted first:mt-0 md:text-[17px]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(1.9rem,4vw,3rem)] leading-[0.98] font-medium tracking-[-0.035em]">
            What we can do
          </h2>
          <Link
            href="/solutions"
            className="border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
          >
            All solutions
          </Link>
        </div>

        <ul
          data-reveal-group=""
          className="mt-8 grid gap-x-8 gap-y-6 border-t border-d-line pt-6 sm:grid-cols-2"
        >
          {serviceCategories.map((category) => (
            <li key={category.id} data-reveal="" className="border-b border-d-line pb-5">
              <Link href={`/solutions/${category.id}`} className="group block">
                <h3 className="text-[19px] font-medium tracking-[-0.01em] transition-colors group-hover:text-signal">
                  {category.name}
                </h3>
                <p className="mt-1.5 max-w-[42ch] text-[14px] leading-relaxed text-d-muted">
                  {category.purpose}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        {values.length > 0 ? (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <li key={value} className="border-t border-d-line pt-3 text-[15px] leading-relaxed">
                {value}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {founder ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
                Leadership
              </p>
              <Image
                src={founder.imagePath}
                alt={`Portrait of ${founder.name}`}
                width={founder.imageWidth}
                height={founder.imageHeight}
                sizes="(max-width: 1024px) 100vw, 360px"
                loading="lazy"
                className="mt-5 h-auto w-full max-w-[360px] rounded-[24px] border border-d-line object-cover"
              />
              <p className="mt-4 text-[16px] font-medium">{founder.name}</p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                {founder.role}
              </p>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <p className="text-[clamp(1.35rem,2.4vw,1.9rem)] leading-snug font-medium tracking-[-0.02em]">
                {founder.motto}
              </p>
              {founder.story.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-d-muted"
                >
                  {paragraph}
                </p>
              ))}
              <p className="mt-6 max-w-[62ch] border-t border-d-line pt-4 text-[14px] leading-relaxed">
                {leadershipNote}
              </p>
              {founder.experience.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase">
                  {founder.experience.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <div className="pt-16 md:pt-20">
        <ContactPanel heading="Talk to us about the business, not the website." />
      </div>
    </>
  );
}
