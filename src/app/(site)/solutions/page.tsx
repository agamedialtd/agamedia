import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { serviceCategories } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Solutions",
  description:
    "Four categories of work: market entry, digital products, business systems and market visibility. Each answers the same questions about the problem, the audience, the process and the price approach.",
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <>
      <Section tone="paper" size="hero">
        <Container>
          <SectionLabel index="02">Solutions</SectionLabel>

          <div className="mt-8 md:max-w-2xl">
            <h1 className="text-h1">Four categories of work.</h1>
            <p className="mt-6 text-body-lg text-muted">
              Each one answers the same questions: the problem, who it is for, what we deliver, how
              it works, what you receive and how it is priced. Choose the one that matches the
              problem in front of you.
            </p>
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {serviceCategories.map((category, index) => (
              <li key={category.id} className="flex">
                <Link
                  href={`/solutions/${category.id}`}
                  className="group flex min-h-40 w-full flex-col justify-between rounded-md border border-line bg-paper p-6 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none"
                >
                  <div>
                    <p className="font-mono text-label text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-3 text-h3">{category.name}</h2>
                    <p className="mt-3 max-w-md text-body text-muted">{category.purpose}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <p className="font-mono text-label uppercase text-muted">
                      {category.services.length} services
                    </p>
                    <span
                      aria-hidden
                      className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-6 border-t border-line pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-small text-muted">
                Not sure which category fits? Four questions point to the closest one.
              </p>
              <ArrowLink href="/assessment">Take the business assessment</ArrowLink>
            </div>
            <ArrowLink href="/start-a-project">Start a project</ArrowLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
