import { projects } from "@/content/projects";
import { serviceCategories } from "@/content/services";

export type ProjectSeed = {
  name: string;
  slug: string;
  status: "draft";
  displayOrder: number;
  featured: false;
};

/**
 * The five confirmed projects, as rows. Only name, slug and draft status are
 * set: client, industry, category, summary, write-up, imagery, stack, outcomes
 * and completion year stay null until Stage 7 verifies them (D38).
 */
export const projectSeed: ProjectSeed[] = projects.map((project, index) => ({
  name: project.name,
  slug: project.slug,
  status: "draft",
  displayOrder: index,
  featured: false,
}));

export type ServiceSeed = {
  name: string;
  slug: string;
  description: string;
  problemAddressed: string;
  deliverables: string[];
  pricingApproach: string;
  displayOrder: number;
  status: "published";
};

/**
 * The four category rows, published because blueprint section 2 approves the
 * offering itself. They exist so a testimonial can reference a service (D57),
 * and so Stage 9's pages have a database record behind each category.
 */
export const serviceSeed: ServiceSeed[] = serviceCategories.map((category, index) => ({
  name: category.name,
  slug: category.id,
  description: category.purpose,
  problemAddressed: category.problem,
  deliverables: category.services,
  pricingApproach: category.pricingApproach,
  displayOrder: index,
  status: "published",
}));
