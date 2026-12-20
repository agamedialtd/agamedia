import { describe, expect, it } from "vitest";
import {
  CURSOR_MIN_WIDTH,
  SMOOTH_SCROLL_MIN_WIDTH,
  WEBGL_MIN_CORES,
  WEBGL_MIN_DEVICE_MEMORY,
  WEBGL_MIN_WIDTH,
  motionCapability,
  type CapabilityInput,
} from "@/lib/motion/capability";

/** A capable desktop: everything on, nothing reported as missing. */
const desktop: CapabilityInput = {
  viewportWidth: 1440,
  prefersReducedMotion: false,
  saveData: false,
  deviceMemory: 8,
  hardwareConcurrency: 8,
  pointerFine: true,
};

function gate(overrides: Partial<CapabilityInput>) {
  return motionCapability({ ...desktop, ...overrides });
}

describe("motionCapability", () => {
  it("allows everything on a capable desktop", () => {
    expect(gate({})).toEqual({
      motion: true,
      smoothScroll: true,
      webgl: true,
      cursor: true,
    });
  });

  it("kills every layer under prefers-reduced-motion", () => {
    expect(gate({ prefersReducedMotion: true })).toEqual({
      motion: false,
      smoothScroll: false,
      webgl: false,
      cursor: false,
    });
  });

  it("kills every layer when saveData is set", () => {
    expect(gate({ saveData: true })).toEqual({
      motion: false,
      smoothScroll: false,
      webgl: false,
      cursor: false,
    });
  });

  it("keeps reveals but drops WebGL at 1023px", () => {
    const capability = gate({ viewportWidth: WEBGL_MIN_WIDTH - 1 });
    expect(capability.motion).toBe(true);
    expect(capability.webgl).toBe(false);
    expect(capability.smoothScroll).toBe(false);
    expect(capability.cursor).toBe(false);
  });

  it("opens WebGL exactly at the width boundary", () => {
    expect(gate({ viewportWidth: WEBGL_MIN_WIDTH }).webgl).toBe(true);
    expect(gate({ viewportWidth: WEBGL_MIN_WIDTH + 1 }).webgl).toBe(true);
  });

  it("drops WebGL below the memory boundary and keeps it at the boundary", () => {
    expect(gate({ deviceMemory: WEBGL_MIN_DEVICE_MEMORY - 0.1 }).webgl).toBe(false);
    expect(gate({ deviceMemory: WEBGL_MIN_DEVICE_MEMORY }).webgl).toBe(true);
    expect(gate({ deviceMemory: WEBGL_MIN_DEVICE_MEMORY + 0.1 }).webgl).toBe(true);
  });

  it("drops WebGL below the core boundary and keeps it at the boundary", () => {
    expect(gate({ hardwareConcurrency: WEBGL_MIN_CORES - 1 }).webgl).toBe(false);
    expect(gate({ hardwareConcurrency: WEBGL_MIN_CORES }).webgl).toBe(true);
    expect(gate({ hardwareConcurrency: WEBGL_MIN_CORES + 1 }).webgl).toBe(true);
  });

  it("treats an unreported memory or core count as unknown, not as slow", () => {
    const capability = gate({ deviceMemory: undefined, hardwareConcurrency: undefined });
    expect(capability.webgl).toBe(true);
  });

  it("keeps motion but drops WebGL and smoothing on a phone", () => {
    const capability = gate({ viewportWidth: 390, pointerFine: false, deviceMemory: 4 });
    expect(capability).toEqual({
      motion: true,
      smoothScroll: false,
      webgl: false,
      cursor: false,
    });
  });

  it("smooths scroll only for a fine pointer at or above 1024px", () => {
    expect(gate({ pointerFine: false }).smoothScroll).toBe(false);
    expect(gate({ viewportWidth: SMOOTH_SCROLL_MIN_WIDTH - 1 }).smoothScroll).toBe(false);
    expect(gate({ viewportWidth: SMOOTH_SCROLL_MIN_WIDTH }).smoothScroll).toBe(true);
  });

  it("shows the cursor only for a fine pointer at or above 1024px", () => {
    expect(gate({ pointerFine: false }).cursor).toBe(false);
    expect(gate({ viewportWidth: CURSOR_MIN_WIDTH - 1 }).cursor).toBe(false);
    expect(gate({ viewportWidth: CURSOR_MIN_WIDTH }).cursor).toBe(true);
  });
});
