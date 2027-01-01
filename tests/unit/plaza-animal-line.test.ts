import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { rim } from "../../apps/client/src/hub-art/tree-line";

/*
 * The Plaza's ducks are drawn with the trees' thin pen (owner, 8 Dec: "nét
 * to quá"), and since they were redrawn so are the animals beside them:
 * every outline round a shape is at most the pen's width for the thickest
 * of them (rim(1.3)). This bakes the real art on a recording canvas and
 * reads each outline's width.
 */
type Call = { fn: string; lineWidth: number; clipped: boolean };
let calls: Call[] = [];
const realDocument = (globalThis as any).document;

beforeAll(() => {
  const ctx = (): any => {
    const state: Record<string, unknown> = { lineWidth: 1 };
    const gradient = { addColorStop() {} };
    // Whether each save() still open has been clipped since.
    const clips = [false];
    return new Proxy(state, {
      get(target, key: string) {
        if (key in target) return target[key];
        if (key.startsWith("create")) return () => gradient;
        if (key === "measureText") return () => ({ width: 10 });
        if (key === "getImageData")
          return () => ({ data: new Uint8ClampedArray(4) });
        return () => {
          if (key === "save") clips.push(clips.at(-1)!);
          if (key === "restore" && clips.length > 1) clips.pop();
          if (key === "clip") clips[clips.length - 1] = true;
          calls.push({
            fn: key,
            lineWidth: target.lineWidth as number,
            clipped: clips.at(-1)!,
          });
        };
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

/** The width of each outline: the stroke that closes a shape. (Inside a
 *  clip it is paint on the shape, such as a butterfly's dark hem.) */
const outlines = () =>
  calls
    .filter((c, i) => {
      if (c.fn !== "stroke" || c.clipped) return false;
      // (Filled first, or not.)
      const before = calls[i - 1]?.fn === "fill" ? calls[i - 2] : calls[i - 1];
      return before?.fn === "closePath";
    })
    .map((c) => c.lineWidth);

/** Each animal as the Plaza draws it, one call for every pose. */
type Draw = (GFX: any, g: unknown) => void;
const poses = (states: string[], draw: (st: string) => Draw): Draw[] =>
  states.map(draw);
const ANIMALS: Record<string, Draw[]> = {
  drake: poses(
    ["swim", "dabble"],
    (st) => (GFX, g) => GFX.duck(g, "drake", st, 0.3, 0, 0, 1, 1, false),
  ),
  hen: poses(
    ["swim", "dabble"],
    (st) => (GFX, g) => GFX.duck(g, "hen", st, 0.3, 0, 0, 1, 1, false),
  ),
  corgi: poses(["idle", "sit"], (st) => (GFX, g) => GFX.dog(g, st, 0.3, 0, 0)),
  cat: poses(["sleep", "awake"], (st) => (GFX, g) => GFX.cat(g, st, 0.3, 0, 0)),
  pigeon: poses(
    ["idle", "fly"],
    (st) => (GFX, g) => GFX.bird(g, "pigeon", st, 0.3, 0, 0),
  ),
  sparrow: poses(
    ["idle", "fly"],
    (st) => (GFX, g) => GFX.bird(g, "sparrow", st, 0.3, 0, 0),
  ),
  koi: [
    (GFX, g) => GFX.fish(g, 0.3, 0, 0, 0),
    (GFX, g) => GFX.fish(g, 0.3, 0, 0, 0, "#ff8a3d", 30, 0.5),
  ],
  butterfly: [(GFX, g) => GFX.butterfly(g, 0.3, 0, 0)],
  dragonfly: [(GFX, g) => GFX.dragonfly(g, 0.3, 0, 0)],
};

describe("the Plaza's animals", () => {
  for (const [name, draws] of Object.entries(ANIMALS))
    it(`the ${name} is outlined with the thin pen`, async () => {
      // A new GFX, so its art is baked again under this test's eyes.
      vi.resetModules();
      const { GFX } = await import("../../apps/client/src/hub-art/gfx");
      calls = [];
      const g = (document as any).createElement().getContext();
      for (const draw of draws) draw(GFX, g);
      const w = outlines();
      expect(w.length).toBeGreaterThan(1);
      expect(Math.max(...w)).toBeLessThanOrEqual(rim(1.3));
    });
});
