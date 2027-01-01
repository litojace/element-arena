import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { rim } from "../../apps/client/src/hub-art/tree-line";

/*
 * The Plaza's ducks are drawn with the trees' thin pen (owner, 8 Dec: "nét
 * to quá"): every outline laid over a filled shape is at most the pen's
 * width for the thickest of them (rim(1.3)). This bakes the real duck art
 * on a recording canvas and reads each outline's width.
 */
type Call = { fn: string; lineWidth: number };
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
        return () =>
          calls.push({ fn: key, lineWidth: target.lineWidth as number });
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

/** The width of each outline: the stroke that closes a shape, filled first
 *  or not. */
const outlines = () =>
  calls
    .filter((c, i) => {
      const before = calls[i - 1]?.fn === "fill" ? calls[i - 2] : calls[i - 1];
      return c.fn === "stroke" && before?.fn === "closePath";
    })
    .map((c) => c.lineWidth);

describe("the Plaza's ducks", () => {
  for (const kind of ["drake", "hen"])
    for (const st of ["swim", "dabble"])
      it(`a ${kind} (${st}) is outlined with the thin pen`, async () => {
        // A new GFX, so its art is baked again under this test's eyes.
        vi.resetModules();
        const { GFX } = await import("../../apps/client/src/hub-art/gfx");
        calls = [];
        const g = (document as any).createElement().getContext();
        GFX.duck(g, kind, st, 0.3, 0, 0, 1, 1, false);
        const w = outlines();
        expect(w.length).toBeGreaterThan(3);
        expect(Math.max(...w)).toBeLessThanOrEqual(rim(1.3));
      });
});
