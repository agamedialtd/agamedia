import { describe, expect, it } from "vitest";
import { modelMatrix, perspective, transformPoint } from "@/lib/motion/mat4";

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

describe("perspective", () => {
  it("uses the field of view for the vertical axis and the aspect for the horizontal", () => {
    const matrix = perspective(90, 2, 0.1, 100);
    expect(near(matrix[5], 1)).toBe(true); // tan(45) = 1
    expect(near(matrix[0], 0.5)).toBe(true);
    expect(matrix[11]).toBe(-1);
    expect(matrix[15]).toBe(0);
  });

  it("puts near and far on the clip range", () => {
    const matrix = perspective(36, 1, 0.1, 100);
    expect(near(matrix[10], (100 + 0.1) / (0.1 - 100))).toBe(true);
    expect(near(matrix[14], (2 * 100 * 0.1) / (0.1 - 100))).toBe(true);
  });
});

describe("modelMatrix", () => {
  it("pushes the origin away from the camera", () => {
    expect(transformPoint(modelMatrix(0, 0, 0, 9), [0, 0, 0])).toEqual([0, 0, -9, 1]);
  });

  it("sends +x to -z after a quarter turn about y", () => {
    const [x, y, z] = transformPoint(modelMatrix(0, Math.PI / 2, 0, 9), [1, 0, 0]);
    expect(near(x, 0)).toBe(true);
    expect(near(y, 0)).toBe(true);
    expect(near(z, -10)).toBe(true);
  });

  it("sends +y to +z after a quarter turn about x", () => {
    const [x, y, z] = transformPoint(modelMatrix(Math.PI / 2, 0, 0, 9), [0, 1, 0]);
    expect(near(x, 0)).toBe(true);
    expect(near(y, 0)).toBe(true);
    expect(near(z, -8)).toBe(true);
  });

  it("keeps the lattice bounded after a full turn", () => {
    const matrix = modelMatrix(0.2, -0.36 + 0.72, 0.03, 9);
    const [x, y, z] = transformPoint(matrix, [3, 2, 1.2]);
    expect(Math.abs(x)).toBeLessThan(6);
    expect(Math.abs(y)).toBeLessThan(6);
    expect(z).toBeLessThan(-3);
  });
});
