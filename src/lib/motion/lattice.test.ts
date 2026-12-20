import { describe, expect, it } from "vitest";
import { buildLattice } from "@/lib/motion/lattice";

describe("buildLattice", () => {
  const lattice = buildLattice();

  it("places four columns by three rows by three depths", () => {
    expect(lattice.nodes).toHaveLength(4 * 3 * 3);
  });

  it("is deterministic", () => {
    expect(buildLattice()).toEqual(lattice);
  });

  it("is symmetric in x and y around the origin", () => {
    const keys = new Set(lattice.nodes.map((node) => node.join("|")));
    for (const [x, y, z] of lattice.nodes) {
      expect(keys.has([-x, -y, z].join("|"))).toBe(true);
    }
  });

  it("only references real nodes and never repeats an edge", () => {
    const seen = new Set<string>();
    for (const [a, b] of lattice.edges) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(lattice.nodes.length);
      expect(b).toBeLessThan(lattice.nodes.length);
      expect(a).not.toBe(b);
      const id = `${Math.min(a, b)}-${Math.max(a, b)}`;
      expect(seen.has(id)).toBe(false);
      seen.add(id);
    }
  });

  it("connects every node, so no part of the frame floats alone", () => {
    const connected = new Set<number>();
    for (const [a, b] of lattice.edges) {
      connected.add(a);
      connected.add(b);
    }
    expect(connected.size).toBe(lattice.nodes.length);
  });

  it("routes the pulse through nodes that exist", () => {
    const keys = new Set(lattice.nodes.map((node) => node.join("|")));
    expect(lattice.pulsePath).toHaveLength(4);
    for (const point of lattice.pulsePath) {
      expect(keys.has(point.join("|"))).toBe(true);
    }
  });
});
