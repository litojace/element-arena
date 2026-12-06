import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { INK_LINE } from "../../apps/client/src/lobby-dens/kit";
import { TREE_LINE, rim } from "../../apps/client/src/hub-art/tree-line";

/*
 * The Plaza's trees and bushes are drawn with the dens' thin pen (owner,
 * 6 Dec: 0.6, trees and bushes only). Their dark rims are filled discs a
 * little bigger than each leaf ball, so this draws the real sprites on a
 * recording canvas and measures how far each rim shows past its ball, and
 * the trunk's and pine's outlines.
 */
type Call = { fn: string; args: number[]; lineWidth: number; fill: unknown };
let calls: Call[] = [];
const realDocument = (globalThis as any).document;

beforeAll(() => {
  const ctx = (): any => {
    const state: Record<string, unknown> = { lineWidth: 1 };
    const gradient = { addColorStop() {} };
    return new Proxy(state, {
      get(target, key: string) {
        if (key in target) return target[key];
        if (key.startsWith("create")) return () => gradient;
        if (key === "measureText") return () => ({ width: 10 });
        if (key === "getImageData")
          return () => ({ data: new Uint8ClampedArray(4) });
        return (...args: number[]) =>
          calls.push({
            fn: key,
            args,
            lineWidth: target.lineWidth as number,
            fill: target.fillStyle,
          });
      },
      set(target, key: string, value) {
        target[key] = value;
        return true;
      },
    });
  };
  (globalThis as any).document = {
    createElement: () => ({ width: 0, height: 0, getContext: ctx }),
    documentElement: { dataset: {}, lang: "", setAttribute() {} },
    addEventListener() {},
    querySelectorAll: () => [],
  };
});
afterAll(() => {
  (globalThis as any).document = realDocument;
});

/** How far each leaf ball's rim shows past the ball, for every ball. */
const rims = () => {
  const arcs = calls.filter((c) => c.fn === "arc");
  const out: number[] = [];
  for (const a of arcs) {
    const ball = arcs.find(
      (b) =>
        b !== a &&
        b.args[0] === a.args[0] &&
        b.args[1] === a.args[1] &&
        b.args[2] < a.args[2] &&
        a.args[2] - b.args[2] < 3,
    );
    if (ball) out.push(Math.round((a.args[2] - ball.args[2]) * 100) / 100);
  }
  return out;
};

describe("the Plaza's trees and bushes", () => {
  it("use the dens' pen", () => {
    expect(TREE_LINE).toBe(0.6);
    expect(TREE_LINE).toBe(INK_LINE);
    expect(rim(2.6)).toBe(1.56);
  });

  it("draw a leafy tree's rim and trunk outline at 0.6 of the old widths", async () => {
    const { GFX } = await import("../../apps/client/src/hub-art/gfx");
    calls = [];
    GFX.tree("round", 101, 1);
    const r = rims();
    expect(r.length).toBeGreaterThan(5);
    expect(new Set(r)).toEqual(new Set([rim(2.6)]));
    // The trunk's outline (its only stroke over 1.5 wide before).
    const strokes = calls
      .filter((c) => c.fn === "stroke")
      .map((c) => c.lineWidth);
    expect(strokes).toContain(rim(1.6));
    expect(strokes).not.toContain(1.6);
  });

  it("draw a bush's rim at 0.6", async () => {
    const { GFX } = await import("../../apps/client/src/hub-art/gfx");
    calls = [];
    GFX.bush("green", 202, 70);
    const r = rims();
    expect(r.length).toBe(5);
    expect(new Set(r)).toEqual(new Set([rim(2.2)]));
  });

  it("draw a pine's outline at 0.6", async () => {
    const { GFX } = await import("../../apps/client/src/hub-art/gfx");
    calls = [];
    GFX.tree("pine", 303, 1);
    const strokes = calls
      .filter((c) => c.fn === "stroke")
      .map((c) => c.lineWidth);
    expect(strokes).toContain(rim(5));
    expect(strokes).not.toContain(5);
  });

  it("draw a boulder's outline at 0.6", async () => {
    const { GFX } = await import("../../apps/client/src/hub-art/gfx");
    calls = [];
    GFX.rock(404, 46);
    const strokes = calls
      .filter((c) => c.fn === "stroke")
      .map((c) => c.lineWidth);
    expect(strokes).toContain(rim(2));
    expect(strokes).not.toContain(2);
  });
});
