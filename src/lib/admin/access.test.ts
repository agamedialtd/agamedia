import { describe, expect, it } from "vitest";
import { toAdminViewer } from "./access";

const row = { id: "admin-1", name: "Ada", email: "Ada@Example.com", role: "owner" as const };

describe("toAdminViewer", () => {
  it("returns null without a session email", () => {
    expect(toAdminViewer(null, [row])).toBeNull();
    expect(toAdminViewer(undefined, [row])).toBeNull();
    expect(toAdminViewer("", [row])).toBeNull();
  });

  it("returns null when the session email has no admin row", () => {
    expect(toAdminViewer("stranger@example.com", [row])).toBeNull();
    expect(toAdminViewer("stranger@example.com", [])).toBeNull();
  });

  it("matches regardless of case and whitespace", () => {
    expect(toAdminViewer("  ada@example.com ", [row])).toEqual({
      adminId: "admin-1",
      name: "Ada",
      email: "Ada@Example.com",
      role: "owner",
    });
  });

  it("never returns a row for a partial match", () => {
    expect(toAdminViewer("ada@example.co", [row])).toBeNull();
    expect(toAdminViewer("ada", [row])).toBeNull();
  });

  it("keeps the stored role", () => {
    expect(toAdminViewer("ada@example.com", [{ ...row, role: "admin" }])?.role).toBe("admin");
  });
});
