import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { aboutBlocks, founder, values } from "@/content/about";
import { serviceCategories } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "AGA Media is a business technology studio: the problem first, the technology second. Founder-led and deliberately small.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <Section tone="paper" size="hero">
        <Container>
          <SectionLabel index="04">About AGA</SectionLabel>
          <h1 className="mt-8 max-w-3xl text-h1">The problem first, the technology second.</h1>
          <p className="mt-6 max-w-xl text-body-lg text-muted">
            AGA Media is a business technology studio. We work on the commercial problem before
            anything gets built: what the business is trying to do, and what is currently in the way.
          </p>
          <p className="mt-6 max-w-xl text-body text-muted">
            Strategy, design and technology, used together on four kinds of work:{" "}
            {serviceCategories.map((category) => category.name.toLowerCase()).join(", ")}.
          </p>
        </Container>
      </Section>

      {aboutBlocks.map((block, index) => (
        <Section key={block.id} tone={index % 2 === 0 ? "alt" : "paper"}>
          <Container>
            <SectionLabel>{block.label}</SectionLabel>
            <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
              <h2 className="max-w-xl text-h2 text-balance">{block.title}</h2>
              <div className="max-w-xl">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-body-lg text-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      ))}

      {values.length > 0 ? (
        <Section tone="alt">
          <Container>
            <SectionLabel>Values</SectionLabel>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {values.map((value) => (
                <li key={value} className="border-t border-line pt-4 text-body-lg">
                  {value}
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {founder ? (
        <Section tone="paper">
          <Container>
            <SectionLabel>The founder</SectionLabel>
            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
              <div>
                <Image
                  src={founder.imagePath}
                  alt={`Portrait of ${founder.name}`}
                  width={founder.imageWidth}
                  height={founder.imageHeight}
                  sizes="(max-width: 1024px) 100vw, 480px"
                  loading="lazy"
                  className="h-auto w-full rounded-lg border border-line object-cover"
                />
                <p className="mt-4 text-body font-medium">{founder.name}</p>
                <p className="mt-1 text-small text-muted">{founder.role}</p>
              </div>
              <div className="max-w-xl">
                {founder.story.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-body-lg text-muted">
                    {paragraph}
                  </p>
                ))}
                {founder.experience.length > 0 ? (
                  <ul className="mt-6 flex flex-col gap-2">
                    {founder.experience.map((item) => (
                      <li key={item} className="border-t border-line pt-3 text-body">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      <Section tone="ink">
        <Container>
          <SectionLabel tone="ink">Start here</SectionLabel>
          <h2 className="mt-8 max-w-2xl text-h2 text-paper">
            A conversation about the business, not the website.
          </h2>
          <p className="mt-6 max-w-xl text-body text-paper/70">
            Tell us what the business is trying to achieve and what is currently in the way. The
            recommendation follows the problem.
          </p>
          <div className="mt-8">
            <ButtonLink href="/start-a-project" variant="inverse">
              Start a project
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}

