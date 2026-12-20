import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Accordion } from "@/components/ui/accordion";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  CheckboxField,
  RadioCardGroup,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/field";
import { MediaFrame } from "@/components/ui/media-frame";
import { Section, SectionLabel } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colours = [
  { token: "paper", value: "#F6F5F2", use: "page background" },
  { token: "paper-2", value: "#EDEBE6", use: "alternating band, quiet surfaces" },
  { token: "ink", value: "#0A0A0B", use: "text, primary button, dark bands" },
  { token: "ink-soft", value: "#16171A", use: "dark section surface" },
  { token: "muted", value: "#5F6168", use: "secondary copy — 6.6:1 on paper" },
  { token: "line", value: "rgba(10,10,11,0.12)", use: "hairlines, card borders" },
  { token: "line-strong", value: "rgba(10,10,11,0.24)", use: "input borders, table rules" },
  { token: "signal", value: "#2337FF", use: "accent — 6.3:1 on paper" },
  { token: "signal-ink", value: "#1B27C7", use: "small blue text — 8.4:1 on paper" },
  { token: "signal-wash", value: "#E7EAFF", use: "tinted surface, selected state" },
  { token: "danger", value: "#C4231B", use: "form errors only" },
  { token: "success", value: "#1E6B3A", use: "confirmation only" },
];

const typeScale = [
  { token: "text-display", sample: "Infrastructure, made visible", className: "text-display" },
  { token: "text-h1", sample: "Better digital infrastructure", className: "text-h1" },
  { token: "text-h2", sample: "Growth creates new demands", className: "text-h2" },
  { token: "text-h3", sample: "The business problem first", className: "text-h3" },
  {
    token: "text-body-lg",
    sample:
      "AGA Media helps businesses build the digital experiences, products and systems they need to compete, operate and grow.",
    className: "text-body-lg",
  },
  {
    token: "text-body",
    sample:
      "Body copy sits at 17px with a 1.6 line height. It is the only size used for paragraphs.",
    className: "text-body",
  },
  {
    token: "text-small",
    sample: "Supporting text, captions and form labels.",
    className: "text-small",
  },
  {
    token: "text-label",
    sample: "Section label / metadata",
    className: "font-mono text-label uppercase",
  },
];

const spacing = [1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 32];

const radii = [
  { token: "xs", className: "rounded-xs", use: "inputs, tags" },
  { token: "sm", className: "rounded-sm", use: "buttons" },
  { token: "md", className: "rounded-md", use: "cards" },
  { token: "lg", className: "rounded-lg", use: "media frames" },
  { token: "full", className: "rounded-full", use: "pills only" },
];

function Specimen({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="border-t border-line py-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-small font-medium text-ink">{title}</h3>
        {note ? <p className="font-mono text-label uppercase text-muted">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DESIGN_SYSTEM !== "on") {
    notFound();
  }

  return (
    <>
      <Section size="compact">
        <Container>
          <SectionLabel index="00">Internal — not part of the public site</SectionLabel>
          <h1 className="mt-8 max-w-3xl text-h1">Design system</h1>
          <p className="mt-4 max-w-xl text-body text-muted">
            Every token and component state used by the site. If something is not on this
            page, it does not exist yet.
          </p>
        </Container>
      </Section>

      <Section size="compact">
        <Container>
          <SectionLabel index="01">Colour</SectionLabel>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {colours.map((colour) => (
              <div key={colour.token} className="rounded-md border border-line bg-paper p-4">
                <div
                  className="mb-3 h-16 w-full rounded-sm border border-line"
                  style={{ backgroundColor: colour.value }}
                />
                <p className="font-mono text-label uppercase text-ink">{colour.token}</p>
                <p className="mt-1 font-mono text-label text-muted">{colour.value}</p>
                <p className="mt-2 text-small text-muted">{colour.use}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-2xl text-small text-muted">
            Blue is a signal, not a surface. Text is ink or muted; blue is reserved for links,
            focus and a single accent panel per page.
          </p>
        </Container>
      </Section>

      <Section tone="alt" size="compact">
        <Container>
          <SectionLabel index="02">Typography — Instrument Sans and Geist Mono</SectionLabel>
          <div className="mt-8 flex flex-col gap-6">
            {typeScale.map((item) => (
              <div
                key={item.token}
                className="grid gap-2 border-t border-line pt-6 lg:grid-cols-[200px_1fr]"
              >
                <p className="font-mono text-label uppercase text-muted">{item.token}</p>
                <p className={item.className}>{item.sample}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="paper" size="compact">
        <Container>
          <SectionLabel index="03">Spacing, radius, rhythm</SectionLabel>
          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="mb-4 text-small font-medium text-ink">Spacing scale (4px base)</h3>
              <ul className="flex flex-col gap-2">
                {spacing.map((step) => (
                  <li key={step} className="flex items-center gap-3">
                    <span className="w-8 font-mono text-label text-muted">{step}</span>
                    <span className="h-2 bg-ink" style={{ width: `${step * 4}px` }} />
                    <span className="font-mono text-label text-muted">{step * 4}px</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-small font-medium text-ink">Radius</h3>
              <ul className="flex flex-col gap-3">
                {radii.map((radius) => (
                  <li key={radius.token} className="flex items-center gap-4">
                    <span
                      className={`size-12 shrink-0 border border-line-strong bg-paper-2 ${radius.className}`}
                    />
                    <span className="font-mono text-label uppercase text-muted">
                      {radius.token}
                    </span>
                    <span className="text-small text-muted">{radius.use}</span>
                  </li>
                ))}
              </ul>
              <h3 className="mt-8 mb-4 text-small font-medium text-ink">Section rhythm</h3>
              <p className="max-w-md text-small text-muted">
                80px mobile, 128px tablet, 144px desktop. Compact sections use 56/80. The hero
                is the only asymmetric block.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="alt" size="compact">
        <Container>
          <SectionLabel index="04">Actions</SectionLabel>
          <Specimen title="Buttons" note="Default, variants, disabled, large">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Start a project</Button>
              <Button variant="secondary">Explore our work</Button>
              <Button variant="ghost">Read more</Button>
              <Button disabled>Disabled</Button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button size="lg">Large primary</Button>
              <Button size="lg" variant="secondary">
                Large secondary
              </Button>
              <ButtonLink href="/design-system" variant="secondary">
                Link as secondary
              </ButtonLink>
            </div>
          </Specimen>
          <Specimen title="Arrow link">
            <ArrowLink href="/design-system">See the case study</ArrowLink>
          </Specimen>
          <Specimen title="Tags">
            <div className="flex flex-wrap items-center gap-2">
              <Tag>Neutral</Tag>
              <Tag tone="signal">Signal</Tag>
              <div className="rounded-sm bg-ink p-3">
                <Tag tone="ink">On ink</Tag>
              </div>
            </div>
          </Specimen>
        </Container>
      </Section>

      <Section tone="paper" size="compact">
        <Container>
          <SectionLabel index="05">Surfaces</SectionLabel>
          <Specimen title="Media frame" note="Placeholder until real imagery exists">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MediaFrame tone="paper" ratio="16/9" label="Project 16:9" />
              <MediaFrame tone="ink" ratio="4/3" label="On ink 4:3" />
              <MediaFrame tone="signal" ratio="1/1" label="Accent 1:1" />
              <MediaFrame tone="paper" ratio="3/4" label="Portrait 3:4" />
            </div>
          </Specimen>
          <Specimen title="Disclosure list" note="Native details element, no JavaScript">
            <Accordion
              items={[
                {
                  id: "market-entry",
                  title: "Market Entry",
                  content:
                    "Brand identity, positioning and a website that makes a new business credible from day one.",
                },
                {
                  id: "digital-products",
                  title: "Digital Products",
                  content:
                    "Corporate platforms, customer portals, booking systems and internal tools.",
                },
                {
                  id: "business-systems",
                  title: "Business Systems",
                  content: "Automation, CRM integration and dashboards that remove manual work.",
                },
              ]}
            />
          </Specimen>
        </Container>
      </Section>

      <Section tone="alt" size="compact">
        <Container>
          <SectionLabel index="06">Form controls</SectionLabel>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <TextField
              label="Business email"
              placeholder="you@company.com"
              hint="We reply to this address."
            />
            <TextField
              label="Business email"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <TextField label="Disabled field" defaultValue="Read only" disabled />
            <SelectField label="Industry" defaultValue="">
              <option value="" disabled>
                Select an industry
              </option>
              <option value="professional-services">Professional services</option>
              <option value="retail">Retail and e-commerce</option>
              <option value="technology">Technology</option>
            </SelectField>
            <TextAreaField
              label="What is the biggest challenge right now?"
              placeholder="In your own words."
              hint="Two or three sentences is plenty."
              className="lg:col-span-2"
            />
            <CheckboxField label="I agree to the privacy policy." hint="Required to submit." />
            <CheckboxField label="Unchecked and disabled" disabled />
            <RadioCardGroup
              legend="What does the business need?"
              name="need"
              defaultValue="website"
              options={[
                { value: "website", label: "Website", description: "A new or rebuilt site." },
                { value: "app", label: "Application", description: "A platform or portal." },
                { value: "automation", label: "Automation", description: "Less manual work." },
                { value: "unsure", label: "Not sure yet", description: "Help me work it out." },
              ]}
              className="lg:col-span-2"
            />
          </div>
        </Container>
      </Section>

      <Section tone="paper" size="compact">
        <Container>
          <SectionLabel index="07">Dark band</SectionLabel>
          <div className="mt-8 rounded-lg bg-ink p-8 text-paper lg:p-12">
            <p className="font-mono text-label uppercase text-paper/60">One dark band per page</p>
            <h2 className="mt-4 max-w-xl text-h2 text-paper">
              The dark surface is used once, for the section that must be remembered.
            </h2>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/design-system" variant="inverse">
                Primary on ink
              </ButtonLink>
              <ButtonLink href="/design-system" variant="inverse-secondary">
                Secondary on ink
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
