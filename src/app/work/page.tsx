import type { Metadata } from "next";
import { PageStub } from "@/components/site/page-stub";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Selected projects, written up as case studies.",
};

export default function WorkPage() {
  return (
    <PageStub
      index="03"
      label="Our Work"
      title="Our Work"
      description="Selected projects, each with its own case study: the client's problem, the work that was done and what changed. A project appears here only once its write-up and imagery are verified."
      stage="07"
    />
  );
}
