import type { Metadata } from "next";
import { PageStub } from "@/components/site/page-stub";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "The discovery conversation: contact, the business, the situation, the need and the outcome.",
};

export default function StartAProjectPage() {
  return (
    <PageStub
      index="06"
      label="Start a project"
      title="Start a project"
      description="The discovery form: five steps covering contact, the business, the situation, the need and the outcome, with a review before anything is sent."
      stage="11"
    />
  );
}
