import type { PublishedTestimonial } from "@/content/visibility";

/**
 * Where quotes are allowed to appear (blueprint 4.5). The repository has already
 * dropped every unpublished or unapproved row, so these functions only decide
 * placement, never permission.
 */

export function testimonialsForProject(
  testimonials: PublishedTestimonial[],
  projectSlug: string,
): PublishedTestimonial[] {
  return testimonials.filter((testimonial) => testimonial.projectSlug === projectSlug);
}

export function testimonialsForService(
  testimonials: PublishedTestimonial[],
  serviceSlug: string,
): PublishedTestimonial[] {
  return testimonials.filter((testimonial) => testimonial.serviceSlug === serviceSlug);
}

/** Featured first, then display order. The homepage is a summary, not an archive. */
export function homepageTestimonials(
  testimonials: PublishedTestimonial[],
  limit = 2,
): PublishedTestimonial[] {
  const featured = testimonials.filter((testimonial) => testimonial.featured);
  const rest = testimonials.filter((testimonial) => !testimonial.featured);
  return [...featured, ...rest].slice(0, limit);
}
