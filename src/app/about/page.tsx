import type { Metadata } from "next";
import { PageStub } from "@/components/site/page-stub";

export const metadata: Metadata = {
  title: "About",
  description: "The business, how it approaches technology, and the experience behind it.",
};

export default function AboutPage() {
  return (
    <PageStub
      index="04"
      label="About"
      title="About"
      description="The business, how it approaches technology, and the experience behind it. Written to describe what exists now — no invented team, history or credentials."
      stage="10"
    />
  );
}
