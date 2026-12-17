import { projects } from "@/content/projects";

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
