import { afterAll, beforeAll, describe, expect, it } from "vitest";

/*
 * The Plaza's animals bake each pose once, into a canvas. The poses that
 * come only now and then (a dog's blink, the cat waking, a duck upending,
 * a bird walking, pecking or taking off, each frame of its wingbeat) are
 * baked while the Plaza opens (GFX.warmAnimalPoses, called by
 * plaza-scene.ts), never in the frame where they first come: a duck's
 * first dabble and a flock's first wingbeats baked five canvases in one
 * frame of a return visit (screen-switch-leaks.spec.ts, main's full run
 * 49104500856). This counts the canvases made while every animal is drawn
 * in every pose over a minute of Plaza time, after the warm-up: none.
 */
let made: string[] = [];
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
        return () => undefined;
      },
      set(target, key: string, value) {
        target[key] = value;
        return true;
      },
    });
  };
  (globalThis as any).document = {
    createElement: (tag: string) => {
      if (tag === "canvas")
        made.push(
          (new Error().stack ?? "")
            .split("\n")
            .slice(2, 5)
            .join(" ")
            .replace(/\s+/g, " "),
        );
      return { width: 0, height: 0, getContext: ctx };
    },
    documentElement: { dataset: {}, lang: "", setAttribute() {} },
    addEventListener() {},
    querySelectorAll: () => [],
  };
});
afterAll(() => {
  (globalThis as any).document = realDocument;
});

/** A minute of Plaza time, at 60 frames a second. */
const FRAMES = Array.from({ length: 3600 }, (_, i) => i / 60);

describe("the Plaza's animals", () => {
  it("bake every pose they take later while the Plaza opens", async () => {
    const { GFX } = await import("../../apps/client/src/hub-art/gfx");
    const g = (document as any).createElement("div").getContext();
    // What every frame draws from the first: baked by the first frame.
    const first = (t: number) => {
      for (const breed of Object.keys(GFX.BREEDS))
        GFX.dog(g, breed, "idle", t, 0, 0);
      GFX.cat(g, "sleep", t, 0, 0);
      for (const kind of ["drake", "hen"]) GFX.duck(g, kind, "swim", t, 0, 0);
      // The pigeons and the sparrow stand about when the Plaza opens.
      GFX.bird(g, "pigeon", "idle", t, 0, 0);
    };
    first(0);
    GFX.warmAnimalPoses();
    made = [];
    for (const t of FRAMES) {
      first(t);
      for (const breed of Object.keys(GFX.BREEDS))
        for (const st of ["walk", "run", "sit", "bark"])
          GFX.dog(g, breed, st, t, 40, 0);
      GFX.cat(g, "awake", t, 0, 0);
      for (const kind of ["drake", "hen"]) GFX.duck(g, kind, "dabble", t, 0, 0);
      for (const kind of ["pigeon", "sparrow", "crow"])
        for (const st of ["idle", "walk", "peck", "fly"])
          GFX.bird(g, kind, st, t, 0, 0);
    }
    expect(made, "canvases baked mid-visit").toEqual([]);
  });
});
