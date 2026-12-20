/**
 * The Stage 14 gates from DESIGN_DIRECTION section 8, in one place:
 *
 *   motion allowed = NOT prefers-reduced-motion AND NOT saveData
 *   webgl allowed  = motion AND viewport >= 1024 AND deviceMemory >= 4 AND cores >= 4
 *
 * Every client component asks this module, so no component can invent a looser
 * gate. The decision function is pure; the browser readings are passed in, which
 * is what makes the boundaries testable without a browser or a clock.
 */

export type CapabilityInput = {
  viewportWidth: number;
  prefersReducedMotion: boolean;
  saveData: boolean;
  /** `navigator.deviceMemory` in GB. Undefined in Safari and Firefox. */
  deviceMemory?: number;
  /** `navigator.hardwareConcurrency`. Undefined when the browser hides it. */
  hardwareConcurrency?: number;
  pointerFine: boolean;
};

export type Capability = {
  /** Section reveals, card hover, the hero pulse. */
  motion: boolean;
  /** Lenis smoothing: desktop pointer devices only. */
  smoothScroll: boolean;
  /** The hero's WebGL layer. */
  webgl: boolean;
  /** The portfolio's pointer pill. */
  cursor: boolean;
};

export const WEBGL_MIN_WIDTH = 1024;
export const WEBGL_MIN_DEVICE_MEMORY = 4;
export const WEBGL_MIN_CORES = 4;
export const SMOOTH_SCROLL_MIN_WIDTH = 1024;
export const CURSOR_MIN_WIDTH = 1024;

/**
 * A browser that does not report a value is not a browser we can prove is slow,
 * so an unknown reading passes. The hero's frame-budget monitor is the runtime
 * backstop: it removes the canvas when the measured frame time collapses.
 */
function atLeast(value: number | undefined, minimum: number): boolean {
  return value === undefined ? true : value >= minimum;
}

export function motionCapability(input: CapabilityInput): Capability {
  const motion = !input.prefersReducedMotion && !input.saveData;

  const webgl =
    motion &&
    input.viewportWidth >= WEBGL_MIN_WIDTH &&
    atLeast(input.deviceMemory, WEBGL_MIN_DEVICE_MEMORY) &&
    atLeast(input.hardwareConcurrency, WEBGL_MIN_CORES);

  const smoothScroll =
    motion && input.pointerFine && input.viewportWidth >= SMOOTH_SCROLL_MIN_WIDTH;

  const cursor = motion && input.pointerFine && input.viewportWidth >= CURSOR_MIN_WIDTH;

  return { motion, smoothScroll, webgl, cursor };
}

type CapabilityNavigator = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/**
 * Reads the browser once. Only call from an effect: both `window` and
 * `navigator` are browser objects, and the gate must never run during
 * prerendering.
 */
export function readBrowserCapability(): Capability {
  const nav = navigator as CapabilityNavigator;

  return motionCapability({
    viewportWidth: window.innerWidth,
    prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    pointerFine: window.matchMedia("(pointer: fine)").matches,
  });
}
