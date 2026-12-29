import { describe, expect, it, vi } from "vitest";
import type { Draw } from "../../scripts/series/engine/within";

/** Paper a test can paint blocks on, in place of a browser's canvas. */
vi.mock("../../scripts/series/engine/paint", () => ({
  newCanvas(width: number, height: number) {
    const data = new Uint8ClampedArray(width * height * 4);
    return {
      canvas: { width, height },
      c: {
        fillRect(x: number, y: number, w: number, h: number) {
          for (let row = y; row < y + h; row++)
            for (let col = x; col < x + w; col++)
              data[(row * width + col) * 4 + 3] = 255;
        },
        getImageData: () => ({ data }),
      },
    };
  },
}));
// (The rigs need a browser; `overlap` doesn't need them.)
vi.mock("../../scripts/series/engine/lay-parts", () => ({ lay: vi.fn() }));
vi.mock("../../scripts/series/props/ears-by-box", () => ({ atJoint: vi.fn() }));
const { overlap } = await import("../../scripts/series/props/rests-on");

const SHEET = { width: 100, height: 100 };
const block =
  (x: number, y: number, w: number, h: number): Draw =>
  (c) =>
    c.fillRect(x, y, w, h);

describe("whether what lies on something touches it", () => {
  const head = block(20, 50, 60, 40);
  it("says how far it reaches in", () => {
    expect(overlap({ over: block(30, 20, 40, 33), under: head }, SHEET)).toBe(
      2,
    );
  });
  it("is below nothing where there is air between them", () => {
    expect(
      overlap({ over: block(30, 20, 40, 25), under: head }, SHEET),
    ).toBeLessThan(0);
  });
  it("counts what is beside it as air, however near", () => {
    expect(overlap({ over: block(0, 20, 10, 60), under: head }, SHEET)).toBe(
      -Infinity,
    );
  });
  it("won't pass where nothing was drawn", () => {
    expect(() => overlap({ over: () => {}, under: head }, SHEET)).toThrow(
      /Nothing lies there/,
    );
  });
});
