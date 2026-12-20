/**
 * Keyboard scroll destinations, mirroring the browser's own distances so Lenis
 * cannot make the keyboard a second-class scroller. Pure, injected measurements,
 * so the boundaries and the clamping are testable without a browser.
 */

export type KeyboardScrollInput = {
  key: string;
  /** `window.scrollY` when the key was pressed. */
  current: number;
  /** `document.documentElement.scrollHeight - window.innerHeight`. */
  maximum: number;
  /** `window.innerHeight`. */
  viewport: number;
  shiftKey: boolean;
};

/** Chrome scrolls 40px per arrow key and one viewport less a little per page. */
export const ARROW_STEP = 40;
export const PAGE_FRACTION = 0.875;

function clamp(value: number, maximum: number): number {
  return Math.min(Math.max(value, 0), Math.max(maximum, 0));
}

export function keyboardScrollDestination(input: KeyboardScrollInput): number | null {
  const page = input.viewport * PAGE_FRACTION;

  switch (input.key) {
    case "Home":
      return 0;
    case "End":
      return clamp(input.maximum, input.maximum);
    case "PageUp":
      return clamp(input.current - page, input.maximum);
    case "PageDown":
      return clamp(input.current + page, input.maximum);
    case "ArrowUp":
      return clamp(input.current - ARROW_STEP, input.maximum);
    case "ArrowDown":
      return clamp(input.current + ARROW_STEP, input.maximum);
    case " ":
    case "Spacebar":
      return clamp(input.shiftKey ? input.current - page : input.current + page, input.maximum);
    default:
      return null;
  }
}
