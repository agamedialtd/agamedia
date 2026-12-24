import { describe, expect, it } from "vitest";
import type { Article, Project, Testimonial } from "@/db/schema";
import {
  isPublicArticle,
  isPublicProject,
  isPublicProjectMedia,
  isPublicTestimonial,
  toPublishedProject,
  toPublishedTestimonial,
  type PublishedProject,
  type PublishedTestimonial,
} from "./visibility";

type ProjectStatus = Project["status"];
type PublicationStatus = Testimonial["status"];
type PermissionStatus = Testimonial["permissionStatus"];

const projectStatuses: ProjectStatus[] = ["draft", "published", "archived"];
const testimonialStatuses: PublicationStatus[] = ["draft", "published", "archived"];
const permissionStatuses: PermissionStatus[] = ["pending", "approved", "declined"];

describe("isPublicProject", () => {
  it("admits only published projects", () => {
    for (const status of projectStatuses) {
      expect(isPublicProject({ status })).toBe(status === "published");
    }
  });
});

describe("isPublicTestimonial", () => {
  it("requires published status and approved permission together", () => {
    for (const status of testimonialStatuses) {
      for (const permissionStatus of permissionStatuses) {
        expect(isPublicTestimonial({ status, permissionStatus })).toBe(
          status === "published" && permissionStatus === "approved",
        );
      }
    }
  });

  it("keeps a published but unapproved testimonial private", () => {
    expect(isPublicTestimonial({ status: "published", permissionStatus: "pending" })).toBe(false);
    expect(isPublicTestimonial({ status: "published", permissionStatus: "declined" })).toBe(false);
  });
});

describe("isPublicArticle", () => {
  const now = new Date("2026-12-17T12:00:00.000Z");
  const article = (status: Article["status"], publishedAt: Date | null) =>
    isPublicArticle({ status, publishedAt }, now);

  it("requires a publication timestamp", () => {
    expect(article("published", null)).toBe(false);
  });

  it("does not admit a draft or archived article even when timestamped", () => {
    const past = new Date(now.getTime() - 1000);
    expect(article("draft", past)).toBe(false);
    expect(article("archived", past)).toBe(false);
  });

  it("becomes public exactly at its timestamp", () => {
    expect(article("published", new Date(now.getTime() - 1000))).toBe(true);
    expect(article("published", now)).toBe(true);
  });

  it("keeps a scheduled article private until its timestamp arrives", () => {
    expect(article("published", new Date(now.getTime() + 1000))).toBe(false);
  });
});

const mediaRow = (overrides: Record<string, unknown> = {}) => ({
  mediaType: "image" as const,
  filePath: "/uploads/2026/12/a.jpg",
  posterPath: null as string | null,
  altText: "The dashboard",
  width: 1600,
  height: 900,
  ...overrides,
});

describe("isPublicProjectMedia", () => {
  it("admits a complete image", () => {
    expect(isPublicProjectMedia(mediaRow())).toBe(true);
  });

  it("refuses an image without alt text, a path or measured dimensions", () => {
    expect(isPublicProjectMedia(mediaRow({ altText: "   " }))).toBe(false);
    expect(isPublicProjectMedia(mediaRow({ filePath: "" }))).toBe(false);
    expect(isPublicProjectMedia(mediaRow({ width: null }))).toBe(false);
    expect(isPublicProjectMedia(mediaRow({ height: 0 }))).toBe(false);
  });

  it("admits a video only when it carries a poster", () => {
    const video = mediaRow({ mediaType: "video", filePath: "/uploads/2026/12/a.mp4" });
    expect(isPublicProjectMedia(video)).toBe(false);
    expect(isPublicProjectMedia({ ...video, posterPath: "/uploads/2026/12/a-poster.jpg" })).toBe(
      true,
    );
    expect(isPublicProjectMedia({ ...video, posterPath: "   " })).toBe(false);
  });

  it("refuses a video that has no alt text or dimensions either", () => {
    const video = mediaRow({
      mediaType: "video",
      filePath: "/uploads/2026/12/a.mp4",
      posterPath: "/uploads/2026/12/a-poster.jpg",
    });
    expect(isPublicProjectMedia({ ...video, altText: "" })).toBe(false);
    expect(isPublicProjectMedia({ ...video, width: null })).toBe(false);
  });
});

describe("view-model mappers", () => {
  it("strip the project gate column", () => {
    const row: Omit<PublishedProject, "media"> & Pick<Project, "status" | "id"> = {
      id: "project-id",
      status: "published",
      slug: "okoiya",
      name: "Okoiya",
      client: null,
      industry: null,
      category: null,
      summary: null,
      challenge: null,
      approach: null,
      solution: null,
      agaRole: null,
      deliverables: [],
      technologyStack: [],
      verifiedOutcomes: [],
      completionYear: null,
      featured: false,
    };
    expect(toPublishedProject(row)).not.toHaveProperty("status");
    expect(toPublishedProject(row)).not.toHaveProperty("id");
    expect(toPublishedProject(row).slug).toBe("okoiya");
  });

  it("strip both testimonial gate columns", () => {
    const row: PublishedTestimonial & Pick<Testimonial, "status" | "permissionStatus"> = {
      status: "published",
      permissionStatus: "approved",
      quote: "They shipped what they promised.",
      authorName: "A. Client",
      authorRole: null,
      organisation: null,
      imagePath: null,
      featured: false,
      projectSlug: null,
      projectName: null,
      serviceSlug: null,
      serviceName: null,
    };
    const testimonial = toPublishedTestimonial(row);
    expect(testimonial).not.toHaveProperty("status");
    expect(testimonial).not.toHaveProperty("permissionStatus");
    expect(testimonial.authorName).toBe("A. Client");
  });
});
