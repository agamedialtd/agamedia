import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { Testimonial } from "@/components/testimonial/testimonial";
import { homepageTestimonials } from "@/content/testimonials";
import { getPublishedTestimonials } from "@/content/repository";

/**
 * Homepage placement. The whole section disappears when no quote is both
 * published and approved, rather than rendering an empty shell (D6, D36).
 */
export async function HomeTestimonials() {
  const testimonials = homepageTestimonials(await getPublishedTestimonials(), 2);
  if (testimonials.length === 0) return null;

  return (
    <Section tone="alt" id="testimonials">
      <Container>
        <SectionLabel>In their words</SectionLabel>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {testimonials.map((testimonial) => (
            <li key={testimonial.authorName} className="flex">
              <Testimonial testimonial={testimonial} className="w-full" />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
