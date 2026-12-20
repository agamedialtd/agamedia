/**
 * The hero's 3D subject: the hairline diagram language (DESIGN_DIRECTION 4)
 * arranged in space as a structural lattice. It is deterministic — no random,
 * no clock — so the geometry can be asserted in a test and looks the same on
 * every visit. Portfolio imagery is still missing (DESIGN_DIRECTION 12), so the
 * subject is a structure, not a fabricated project surface.
 */

export type LatticePoint = readonly [number, number, number];

export type Lattice = {
  nodes: readonly LatticePoint[];
  /** Index pairs into `nodes`, each pair used once. */
  edges: readonly (readonly [number, number])[];
  /** The nodes the signal pulse travels through, in order. */
  pulsePath: readonly LatticePoint[];
};

/** Four columns, three rows, three depths: a frame, not a cube of noise. */
const XS = [-3, -1, 1, 3] as const;
const YS = [-2, 0, 2] as const;
const ZS = [1.2, 0, -1.2] as const;

function key(x: number, y: number, z: number): string {
  return `${x}|${y}|${z}`;
}

export function buildLattice(): Lattice {
  const nodes: LatticePoint[] = [];
  const index = new Map<string, number>();

  for (const z of ZS) {
    for (const y of YS) {
      for (const x of XS) {
        index.set(key(x, y, z), nodes.length);
        nodes.push([x, y, z]);
      }
    }
  }

  const edges: (readonly [number, number])[] = [];
  const seen = new Set<string>();

  const addEdge = (a: number, b: number) => {
    const low = Math.min(a, b);
    const high = Math.max(a, b);
    const id = `${low}-${high}`;
    if (seen.has(id)) return;
    seen.add(id);
    edges.push([low, high]);
  };

  const at = (x: number, y: number, z: number): number => {
    const found = index.get(key(x, y, z));
    if (found === undefined) throw new Error(`lattice node missing at ${x},${y},${z}`);
    return found;
  };

  // In-plane rules: the grid lines of the poster, extruded.
  for (const z of ZS) {
    for (const y of YS) {
      for (let i = 0; i < XS.length - 1; i += 1) {
        addEdge(at(XS[i], y, z), at(XS[i + 1], y, z));
      }
    }
    for (const x of XS) {
      for (let i = 0; i < YS.length - 1; i += 1) {
        addEdge(at(x, YS[i], z), at(x, YS[i + 1], z));
      }
    }
  }

  // Depth connectors on the inner columns only, so the outer frame stays quiet.
  for (const x of [-1, 1] as const) {
    for (const y of YS) {
      addEdge(at(x, y, 1.2), at(x, y, 0));
      addEdge(at(x, y, 0), at(x, y, -1.2));
    }
  }

  return {
    nodes,
    edges,
    pulsePath: [
      [-3, -2, 1.2],
      [-1, 0, 0],
      [1, 0, 0],
      [3, 2, -1.2],
    ],
  };
}
