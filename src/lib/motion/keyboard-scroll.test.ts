import { describe, expect, it } from "vitest";
import {
  ARROW_STEP,
  PAGE_FRACTION,
  keyboardScrollDestination,
  type KeyboardScrollInput,
} from "@/lib/motion/keyboard-scroll";

const base: KeyboardScrollInput = {
  key: "PageDown",
  current: 1000,
  maximum: 4000,
  viewport: 800,
  shiftKey: false,
};

function destination(overrides: Partial<KeyboardScrollInput>) {
  return keyboardScrollDestination({ ...base, ...overrides });
}

describe("keyboardScrollDestination", () => {
  it("returns null for keys the browser owns", () => {
    expect(destination({ key: "a" })).toBeNull();
    expect(destination({ key: "Enter" })).toBeNull();
    expect(destination({ key: "Tab" })).toBeNull();
  });

  it("jumps to the top and the bottom", () => {
    expect(destination({ key: "Home" })).toBe(0);
    expect(destination({ key: "End" })).toBe(4000);
    expect(destination({ key: "End", maximum: 0 })).toBe(0);
  });

  it("moves one page less a little", () => {
    expect(destination({ key: "PageDown" })).toBe(1000 + 800 * PAGE_FRACTION);
    expect(destination({ key: "PageUp" })).toBe(1000 - 800 * PAGE_FRACTION);
  });

  it("clamps a page move at both ends", () => {
    expect(destination({ key: "PageDown", current: 3900 })).toBe(4000);
    expect(destination({ key: "PageUp", current: 100 })).toBe(0);
  });

  it("moves one arrow step and clamps it", () => {
    expect(destination({ key: "ArrowDown" })).toBe(1000 + ARROW_STEP);
    expect(destination({ key: "ArrowUp" })).toBe(1000 - ARROW_STEP);
    expect(destination({ key: "ArrowDown", current: 3990 })).toBe(4000);
    expect(destination({ key: "ArrowUp", current: 10 })).toBe(0);
  });

  it("pages forward on space and back on shift plus space", () => {
    expect(destination({ key: " " })).toBe(1000 + 800 * PAGE_FRACTION);
    expect(destination({ key: " ", shiftKey: true })).toBe(1000 - 800 * PAGE_FRACTION);
    expect(destination({ key: "Spacebar", current: 0 })).toBe(800 * PAGE_FRACTION);
  });

  it("never returns a negative or past-the-end destination", () => {
    expect(destination({ key: "PageDown", current: 0, maximum: -10 })).toBe(0);
    expect(destination({ key: "ArrowDown", current: 0, maximum: 0 })).toBe(0);
  });
});
