import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Design directions",
  robots: { index: false, follow: false },
};

const options = [
  {
    href: "/design-test/a",
    title: "A — Bold editorial / technical",
    body: "Oversized display type, a hard grid with visible rules, mono chapter labels, one blue signal. Works with type alone.",
  },
  {
    href: "/design-test/b",
    title: "B — Dark cinematic studio",
    body: "Near-black canvas, warm light, large media frames and quiet type. Needs real project imagery to be finished.",
  },
  {
    href: "/design-test/c",
    title: "C — Warm paper / crafted",
    body: "Serif display, an editorial grid, catalogue project entries and a terracotta accent. Works with type alone.",
  },
  {
    href: "/design-test/d",
    title: "D — Reference-led (Osmo / Mobbin)",
    body: "Floating pill nav, giant centred display, a radial deck of tilted frames, a soft product frame and a cropped footer wordmark. Follows the reference captures on purpose.",
  },
];

export default function DesignTestPage() {
  return (
    <main className="mx-auto w-full max-w-[900px] px-6 py-16">
      <p className="font-mono text-[10px] tracking-[0.18em] text-[#5e6066] uppercase">Stage 18 · direction test</p>
      <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] leading-tight font-medium tracking-[-0.03em]">
        Three ways to present the same page.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-[#5e6066]">
        The same hero and the same two project entries, styled in three directions. Nothing here is
        linked from the public site and the route is noindex.
      </p>

      <ul className="mt-10 grid gap-4">
        {options.map((option) => (
          <li key={option.href}>
            <Link
              href={option.href}
              className="block rounded-md border border-black/10 bg-white p-6 transition-colors hover:border-black/30"
            >
              <p className="text-[20px] font-medium tracking-[-0.01em]">{option.title}</p>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-[#5e6066]">{option.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
