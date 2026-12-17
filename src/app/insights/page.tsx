import type { Metadata } from "next";
import { PageStub } from "@/components/site/page-stub";

export const metadata: Metadata = {
  title: "Insights",
  description: "Articles on digital infrastructure, products and systems.",
};

export default function InsightsPage() {
  return (
    <PageStub
      index="05"
      label="Insights"
      title="Insights"
      description="Articles on digital infrastructure, products and systems. The index publishes once there is writing worth reading, rather than an empty shell."
      stage="10"
    />
  );
}
