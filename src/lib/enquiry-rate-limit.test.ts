import { describe, expect, it } from "vitest";
import { createSlidingWindowLimiter } from "./enquiry-rate-limit";

function setup({ limit = 5, windowMs = 60_000 } = {}) {
  let clock = 1_000_000;
  const limiter = createSlidingWindowLimiter({ limit, windowMs, now: () => clock });
  return {
    limiter,
    at: (value: number) => {
      clock = value;
    },
  };
}

describe("createSlidingWindowLimiter", () => {
  it("allows five requests and rejects the sixth in the same minute", () => {
    const { limiter } = setup();
    const results = Array.from({ length: 6 }, () => limiter.check("ip:203.0.113.7"));
    expect(results).toEqual([true, true, true, true, true, false]);
  });

  it("keeps keys independent", () => {
    const { limiter } = setup();
    for (let index = 0; index < 5; index += 1) limiter.check("ip:a");
    expect(limiter.check("ip:a")).toBe(false);
    expect(limiter.check("ip:b")).toBe(true);
  });

  it("rejects at one second before the window closes and allows exactly at the boundary", () => {
    const { limiter, at } = setup();
    const start = 1_000_000;
    for (let index = 0; index < 6; index += 1) limiter.check("ip:a");

    at(start + 59_999);
    expect(limiter.check("ip:a")).toBe(false);

    at(start + 60_000);
    expect(limiter.check("ip:a")).toBe(true);
  });

  it("restores the full allowance after the window has passed", () => {
    const { limiter, at } = setup();
    const start = 1_000_000;
    for (let index = 0; index < 6; index += 1) limiter.check("ip:a");

    at(start + 60_001);
    const results = Array.from({ length: 5 }, () => limiter.check("ip:a"));
    expect(results).toEqual([true, true, true, true, true]);
    expect(limiter.check("ip:a")).toBe(false);
  });

  it("a failed attempt counts, so a burst cannot reset the window", () => {
    const { limiter, at } = setup();
    const start = 1_000_000;
    for (let index = 0; index < 5; index += 1) limiter.check("ip:a");

    at(start + 30_000);
    expect(limiter.check("ip:a")).toBe(false);

    at(start + 59_000);
    expect(limiter.check("ip:a")).toBe(false);

    at(start + 60_000);
    expect(limiter.check("ip:a")).toBe(true);
  });
});
