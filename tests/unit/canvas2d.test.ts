import { describe, expect, it } from "vitest";
import { canvas2d } from "../../apps/client/src/app/canvas2d";

// app/canvas2d.ts: a canvas's 2D context, or an error naming what failed.
const canvas = (ctx: unknown, width = 320, height = 180) =>
  ({
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx : null),
  }) as unknown as HTMLCanvasElement;

describe("canvas2d", () => {
  it("hands back the 2D context", () => {
    const g = { fillRect() {} };
    expect(canvas2d(canvas(g), "a test")).toBe(g);
  });
  it("names what failed and the canvas's size when there is none", () => {
    expect(() => canvas2d(canvas(null, 640, 360), "the Plaza map")).toThrow(
      "the Plaza map: no 2D context for a 640x360 canvas",
    );
  });
  it("passes its settings on to getContext, and none when given none", () => {
    const asked: unknown[][] = [];
    const c = {
      width: 1,
      height: 1,
      getContext: (...args: unknown[]) => (asked.push(args), {}),
    } as unknown as HTMLCanvasElement;
    canvas2d(c, "a test");
    canvas2d(c, "a test", { willReadFrequently: true });
    expect(asked).toEqual([["2d"], ["2d", { willReadFrequently: true }]]);
  });
  it("is what sprite() throws in hub-art/gfx.ts", () => {
    expect(() => canvas2d(canvas(null, 2, 4), "sprite")).toThrow(
      "sprite: no 2D context for a 2x4 canvas",
    );
  });
});
