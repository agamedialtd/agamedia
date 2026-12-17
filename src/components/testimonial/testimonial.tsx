import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { PublishedTestimonial } from "@/content/visibility";

export type TestimonialVariant = "card" | "inline";

/**
 * One quote, one object. Quote first, attribution second (DESIGN_DIRECTION 7).
 * Only a repository view model reaches this component, and that model has
 * already passed the published-and-approved gate.
 */
export function Testimonial({
  testimonial,
  variant = "card",
  className,
}: {
  testimonial: PublishedTestimonial;
  variant?: TestimonialVariant;
  className?: string;
}) {
  const attribution = [testimonial.authorRole, testimonial.organisation]
    .filter((part): part is string => Boolean(part))
    .join(", ");
  const isCard = variant === "card";

  return (
    <figure
      className={cn(
        isCard ? "rounded-md border border-line bg-paper p-6 md:p-8" : "border-l border-line pl-6",
        className,
      )}
    >
      <blockquote className={isCard ? "text-h3" : "text-body-lg"}>
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption className="mt-6 flex items-start gap-4">
        {testimonial.imagePath ? (
          <Image
            src={testimonial.imagePath}
            alt={`Portrait of ${testimonial.authorName}`}
            width={80}
            height={80}
            sizes="80px"
            loading="lazy"
            className="h-20 w-20 rounded-xs border border-line object-cover"
          />
        ) : null}
        <div className="min-w-0">
          <p className="text-body font-medium">{testimonial.authorName}</p>
          {attribution ? <p className="mt-1 text-small text-muted">{attribution}</p> : null}
          {testimonial.projectSlug ? (
            <Link
              href={`/work/${testimonial.projectSlug}`}
              className="mt-2 inline-block text-small text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              {testimonial.projectName ?? "Read the case study"}
            </Link>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
