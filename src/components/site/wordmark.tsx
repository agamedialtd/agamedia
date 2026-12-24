import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

/**
 * The supplied lockup (D18), exported by `npm run brand:export`: ink on a light
 * surface, light inside the black pill, both with transparency so nothing draws
 * a plate behind them. Decorative — the link carries the accessible name.
 */
const LOGO = { width: 720, height: 283 } as const;

const tones = {
  ink: site.logoPath,
  light: site.logoLightPath,
} as const;

export type LogoTone = keyof typeof tones;

export function Logo({
  tone = "ink",
  height = 20,
  className,
  priority = false,
}: {
  tone?: LogoTone;
  height?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={tones[tone]}
      alt=""
      aria-hidden
      width={LOGO.width}
      height={LOGO.height}
      priority={priority}
      sizes={`${Math.round((height * LOGO.width) / LOGO.height)}px`}
      style={{ height, width: "auto" }}
      className={className}
    />
  );
}

/** The lockup as the home link, for surfaces outside the header pill. */
export function WordmarkLink({
  className,
  onClick,
  tone = "ink",
  height = 20,
}: {
  className?: string;
  onClick?: () => void;
  tone?: LogoTone;
  height?: number;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn("inline-flex min-h-11 items-center", className)}
    >
      <Logo tone={tone} height={height} />
      <span className="sr-only">AGA Media — home</span>
    </Link>
  );
}
