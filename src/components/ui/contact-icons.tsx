import { contact, telHref, whatsappHref } from "@/lib/contact";
import { cn } from "@/lib/cn";

/**
 * Call and WhatsApp as icons (29 Dec 2026). The number used to be printed as a
 * link wherever it appeared — "WhatsApp 07026045078" in the hero, the FAQ, the
 * footer and the contact panel — which crowded every one of those places and
 * repeated the same nine digits four times.
 *
 * Each control is a 44px target with the number in its accessible name, so a
 * screen reader hears "Call AGA Media on 07026045078" while the page shows a
 * phone glyph, and a long-press or a hover title still reveals the digits.
 * The marks are ours; no logo is implied.
 */
export function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[18px]", className)}
    >
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.2 2.2z" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={cn("size-[18px]", className)}>
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.02zM12.05 20.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.98-.14.16-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.18-.47-.3z" />
    </svg>
  );
}

const controlBase =
  "inline-flex items-center justify-center rounded-full border transition-colors duration-150 ease-brand motion-reduce:transition-none";

export function ContactIconLinks({
  tone = "dark",
  size = "md",
  className,
}: {
  /** `dark` for a light surface (ink glyph), `light` for the dark panels. */
  tone?: "dark" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  const look =
    tone === "dark"
      ? "border-d-line text-d-ink hover:border-signal hover:bg-signal hover:text-white"
      : "border-white/30 text-white hover:border-white hover:bg-white hover:text-d-ink";
  const box = size === "lg" ? "size-12" : "size-11";

  return (
    <span className={cn("flex items-center gap-2", className)}>
      <a
        href={telHref()}
        aria-label={`Call AGA Media on ${contact.phone}`}
        title={`Call ${contact.phone}`}
        className={cn(controlBase, look, box)}
      >
        <PhoneIcon />
      </a>
      <a
        href={whatsappHref()}
        aria-label={`Message AGA Media on WhatsApp (${contact.phone})`}
        title={`WhatsApp ${contact.phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(controlBase, look, box)}
      >
        <WhatsAppIcon />
      </a>
    </span>
  );
}
