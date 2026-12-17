export type ProjectSummary = {
  slug: string;
  name: string;
  /** Every project in the confirmed inventory is completed (blueprint 4.1). */
  status: "completed";
  /** False until the case study, imagery and role framing are confirmed (Stage 7). */
  published: boolean;
};

/**
 * The five confirmed projects from PRODUCT_BLUEPRINT section 4.1. PowerHalo is
 * deliberately absent. Nothing else about a project is stored here until it is
 * verified: no industry, no category, no outcome, no imagery.
 */
export const projects: ProjectSummary[] = [
  { slug: "noc-voting-platform", name: "NOC Voting Platform", status: "completed", published: false },
  { slug: "okoiya", name: "Okoiya", status: "completed", published: false },
  { slug: "goshbeth", name: "Goshbeth Limited", status: "completed", published: false },
  {
    slug: "rccg-rehoboth-centre",
    name: "RCCG Rehoboth Centre",
    status: "completed",
    published: false,
  },
  { slug: "lush-hairs", name: "Lush Hairs", status: "completed", published: false },
];

/**
 * Where a card should point. An unpublished case study has no route yet, so the
 * card goes to the work index instead of a 404 (DECISIONS D34).
 */
export function projectHref(project: Pick<ProjectSummary, "slug" | "published">): string {
  return project.published ? `/work/${project.slug}` : "/work";
}
