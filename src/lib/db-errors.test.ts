import { describe, expect, it } from "vitest";
import { isForeignKeyViolation, isUniqueViolation } from "./db-errors";

describe("isUniqueViolation", () => {
  it("matches only the named constraint", () => {
    const error = { code: "23505", constraint: "project_slug_key" };
    expect(isUniqueViolation(error, "project_slug_key")).toBe(true);
    expect(isUniqueViolation(error, "article_slug_key")).toBe(false);
  });

  it("finds the constraint in the detail when it is not a field", () => {
    const error = {
      code: "23505",
      detail: "Key (slug)=(harbour) already exists in project_slug_key.",
    };
    expect(isUniqueViolation(error, "project_slug_key")).toBe(true);
  });

  it("ignores every other error", () => {
    expect(isUniqueViolation({ code: "23503" }, "project_slug_key")).toBe(false);
    expect(isUniqueViolation({ code: "23505" }, "project_slug_key")).toBe(false);
    expect(isUniqueViolation(new Error("boom"), "project_slug_key")).toBe(false);
    expect(isUniqueViolation(null, "project_slug_key")).toBe(false);
  });
});

describe("isForeignKeyViolation", () => {
  it("detects a missing referenced row", () => {
    expect(isForeignKeyViolation({ code: "23503" })).toBe(true);
    expect(isForeignKeyViolation({ code: "23505" })).toBe(false);
    expect(isForeignKeyViolation(undefined)).toBe(false);
  });
});
