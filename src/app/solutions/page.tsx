import type { Metadata } from "next";
import { PageStub } from "@/components/site/page-stub";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Four categories of work: market entry, digital products, business systems and market visibility.",
};

export default function SolutionsPage() {
  return (
    <PageStub
      index="02"
      label="Solutions"
      title="Solutions"
      description="Four categories of work: market entry, digital products, business systems and market visibility. Each page answers the same nine questions about the problem, the audience, the deliverables and the process."
      stage="09"
    />
  );
}
