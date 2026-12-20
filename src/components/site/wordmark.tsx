import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Typographic wordmark. The logo file is not supplied yet (DECISIONS D18), so
 * the fallback lockup from DESIGN_DIRECTION section 12 is used: AGA in
 * Instrument Sans 600 and MEDIA in the mono label face.
 */
export function WordmarkLink({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="AGA Media — home"
      className={cn("inline-flex min-h-11 items-center text-ink", className)}
    >
      <span className="inline-flex items-baseline gap-1.5">
        <span className="text-h3">AGA</span>
        <span className="font-mono text-label uppercase text-muted">Media</span>
      </span>
    </Link>
  );
}

/**
 * Oversized cropped wordmark that closes the footer. Decorative only, so it is
 * hidden from assistive technology and never takes a click. `data-wordmark` is
 * the 8 percent parallax target for the motion system; without it the wordmark
 * simply sits still.
 */
export function FooterWordmark() {
  return (
    <div aria-hidden className="w-full overflow-hidden">
      <p
        data-wordmark=""
        className="translate-y-[0.16em] whitespace-nowrap text-center text-[18.8vw] leading-[0.75] font-semibold tracking-[-0.045em] text-ink select-none"
      >
        AGAMEDIA
      </p>
    </div>
  );
}
