import { notFound } from "next/navigation";
import { DirectionA } from "@/components/design-test/direction-a";
import { DirectionB } from "@/components/design-test/direction-b";
import { DirectionC } from "@/components/design-test/direction-c";
import { DirectionD } from "@/components/design-test/direction-d";

const directions = {
  a: { title: "A — Bold editorial / technical", Component: DirectionA },
  b: { title: "B — Dark cinematic studio", Component: DirectionB },
  c: { title: "C — Warm paper / crafted", Component: DirectionC },
  d: { title: "D — Reference-led", Component: DirectionD },
} as const;

type DirectionId = keyof typeof directions;

/**
 * The direction is taken from the URL and resolved before the response starts,
 * exactly like the case-study route. `instant = false` is the documented way to
 * block here; the alternative is a Suspense shell with nothing to show.
 */
export const instant = false;

export function generateStaticParams() {
  return Object.keys(directions).map((direction) => ({ direction }));
}

export default async function DirectionPage({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;
  const entry = directions[direction as DirectionId];
  if (!entry) notFound();

  return (
    <>
      <h1 className="sr-only">{entry.title}</h1>
      <entry.Component />
    </>
  );
}
