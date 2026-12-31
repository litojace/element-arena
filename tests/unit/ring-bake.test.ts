import { afterEach, describe, expect, it, vi } from "vitest";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { groundRing } from "../../apps/client/src/skins/fx-ground";
import { drawGoldmendFx } from "../../apps/client/src/skins/goldmend-fx";
import {
  RING_SETTLE_MS,
  RingCache,
  canvasRingSink,
  ringRes,
  ringSize,
  setRingPictures,
  type BakedRing,
  type RingLayerPair,
  type RingSink,
} from "../../apps/client/src/skins/ring-bake";

/**
 * A Mythical's still rings as pictures painted once (skins/ring-bake.ts):
 * which rings ask for a picture and which draw live, and how pictures are
 * kept. That a picture looks like the drawing is checked in the browser
 * (tests/visual/ring-bake.spec.ts).
 */

/** A Graphics stand-in that counts its drawing calls. */
function graphics() {
  const count = { n: 0 };
  const g: any = new Proxy(
    {},
    { get: (_, m) => (m === "then" ? undefined : () => (count.n++, g)) },
  );
  return { g, count };
}
/** A sink that notes what is asked of it, and paints nothing. */
function sink(res = 2) {
  const asked: { key: string; halfW: number; halfH: number }[] = [];
  const placed: {
    key: string;
    x: number;
    y: number;
    alpha: number;
    on: RingLayerPair;
  }[] = [];
  const s: RingSink = {
    res,
    ring: (key, halfW, halfH) => {
      asked.push({ key, halfW, halfH });
      return { key, ox: 0, oy: 0, res };
    },
    place: (ring, x, y, alpha, on = "effect") =>
      placed.push({ key: ring.key, x, y, alpha, on }),
  };
  return { sink: s, asked, placed };
}
const ctx = (angle: number, rings?: RingSink, own?: "halo layers") => {
  const front = graphics(),
    behind = graphics(),
    halo = graphics(),
    haloBehind = graphics();
  const c: FxContext = {
    g: front.g,
    under: behind.g,
    // A back halo's own layers, where the frame has them (rig-depth.ts).
    ...(own ? { halo: halo.g, haloBehind: haloBehind.g } : {}),
    emit: () => {},
    chance: () => false,
    x: 200,
    y: 174,
    headX: 200,
    headY: 120,
    sc: 1,
    now: 10_000,
    dt: 0.05,
    angle,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient: false,
    rings,
  };
  return {
    c,
    front: front.count,
    behind: behind.count,
    halo: halo.count,
    haloBehind: haloBehind.count,
  };
};

afterEach(() => {
  setRingPictures(true);
  vi.unstubAllGlobals();
});

describe("a ring on the ground", () => {
  it("draws live without a sink, a stroke on each layer", () => {
    const { c, front, behind } = ctx(Math.PI / 2);
    groundRing(c, 56, 0xffcc00, 0.7, 2, true);
    expect(front.n).toBeGreaterThan(0);
    expect(behind.n).toBeGreaterThan(0);
  });

  it("is a picture where the frame has a sink and the ring is still: painted at the size on screen, placed at this frame's alpha, nothing stroked", () => {
    const s = sink(2);
    const { c, front, behind } = ctx(Math.PI / 2, s.sink);
    groundRing(c, 56, 0xffcc00, 0.7, 2, true);
    groundRing(c, 56, 0xffcc00, 0.4, 2, true);
    expect(front.n + behind.n).toBe(0);
    // The same ring twice, at two alphas: one picture, placed twice.
    expect(new Set(s.asked.map((a) => a.key)).size).toBe(1);
    // 56 across at 2 px a unit: 56 px out, half the 4 px line, a pixel more.
    expect(s.asked[0].halfW).toBeCloseTo(56 + 2 + 1);
    expect(s.asked[0].halfH).toBeLessThan(s.asked[0].halfW);
    expect(s.placed.map((p) => p.alpha)).toEqual([0.7, 0.4]);
    expect(s.placed[0]).toMatchObject({ x: 200 });
  });

  it("draws live when it grows or moves (a shockwave), sink or not: every frame of it would be a new picture", () => {
    const s = sink();
    const { c, front, behind } = ctx(Math.PI / 2, s.sink);
    for (const width of [40, 52, 64]) groundRing(c, width, 0xffcc00, 0.7, 2);
    expect(s.asked).toEqual([]);
    expect(front.n + behind.n).toBeGreaterThan(0);
  });

  it("gets its own picture for each size, colour and line", () => {
    const s = sink();
    const { c } = ctx(Math.PI / 2, s.sink);
    groundRing(c, 56, 0xffcc00, 0.7, 2, true);
    groundRing(c, 46, 0xffcc00, 0.7, 2, true);
    groundRing(c, 56, 0x66ccff, 0.7, 2, true);
    groundRing(c, 56, 0xffcc00, 0.7, 1.2, true);
    expect(new Set(s.asked.map((a) => a.key)).size).toBe(4);
  });
});

describe("a Goldmend's halo at Stage III", () => {
  const halo = (asked: { key: string }[]) =>
    asked.filter((a) => a.key.startsWith("goldmend-halo|"));

  it("has its bands as one picture facing the camera, away from it, and edge-on", () => {
    for (const angle of [Math.PI / 2, -Math.PI / 2, 0, Math.PI]) {
      const s = sink();
      drawGoldmendFx(ctx(angle, s.sink).c, "voltkit", 3);
      expect(halo(s.asked), `at ${angle}`).toHaveLength(1);
    }
  });

  it("draws its bands live turned part-way (a fight's turn): its width is any value there", () => {
    const s = sink();
    drawGoldmendFx(ctx(Math.PI / 4, s.sink).c, "voltkit", 3);
    expect(halo(s.asked)).toEqual([]);
    // The rings on the ground are still pictures: they don't turn.
    expect(s.asked.length).toBeGreaterThan(0);
  });

  it("still draws what turns live, over the picture: fewer calls than drawing it all, not none", () => {
    const live = ctx(Math.PI / 2);
    drawGoldmendFx(live.c, "voltkit", 3);
    const s = sink();
    const pictured = ctx(Math.PI / 2, s.sink);
    drawGoldmendFx(pictured.c, "voltkit", 3);
    const calls = (f: typeof live) => f.front.n + f.behind.n;
    expect(calls(pictured)).toBeGreaterThan(0);
    expect(calls(pictured)).toBeLessThan(calls(live));
  });

  it("goes on the halo's own layers, picture and turning parts, under the pet: the ground's rings on the effect's", () => {
    // From behind, where the whole halo is in front of the fighter.
    const s = sink();
    const f = ctx(-Math.PI / 2, s.sink, "halo layers");
    drawGoldmendFx(f.c, "voltkit", 3);
    const on = (prefix: string) =>
      s.placed.filter((p) => p.key.startsWith(prefix)).map((p) => p.on);
    expect(on("goldmend-halo|")).toEqual(["halo"]);
    expect(on("ground-ring|")).toEqual(["effect", "effect"]);
    // What turns is drawn live on the halo's layer, none of it behind.
    expect(f.halo.n).toBeGreaterThan(0);
    expect(f.haloBehind.n).toBe(0);
  });

  it("asks for no halo picture below Stage III: one ground ring at Stage I, two at II", () => {
    const two = sink();
    drawGoldmendFx(ctx(Math.PI / 2, two.sink).c, "voltkit", 2);
    expect(halo(two.asked)).toEqual([]);
    expect(two.asked.every((a) => a.key.startsWith("ground-ring|"))).toBe(true);
    expect(two.asked).toHaveLength(2);
    const one = sink();
    drawGoldmendFx(ctx(Math.PI / 2, one.sink).c, "voltkit", 1);
    expect(halo(one.asked)).toEqual([]);
    expect(one.asked).toHaveLength(1);
    expect(one.asked[0].key.startsWith("ground-ring|")).toBe(true);
  });
});

describe("pictures kept", () => {
  const ring = (key: string): BakedRing => ({ key, ox: 0, oy: 0, res: 1 });

  it("paints a ring once and gives the same picture after", () => {
    const cache = new RingCache(4);
    let painted = 0;
    const get = () => cache.get("a", () => (painted++, ring("a")));
    expect(get()).toBe(get());
    expect(painted).toBe(1);
  });

  it("lets the least lately used go past its limit, and says which", () => {
    const dropped: string[] = [];
    const cache = new RingCache(2, (r) => dropped.push(r.key));
    for (const key of ["a", "b"]) cache.get(key, () => ring(key));
    // "a" is used again, so "b" is the one to go.
    cache.get("a", () => ring("a"));
    cache.get("c", () => ring("c"));
    expect(dropped).toEqual(["b"]);
    expect(cache.size).toBe(2);
  });
});

describe("the Plaza's sink", () => {
  const on = (zoom: number) =>
    ({ getTransform: () => ({ a: zoom }) }) as CanvasRenderingContext2D;
  const layer = graphics().g;
  const layers = { under: layer, front: layer };

  it("gives none where no picture can be painted (no page)", () => {
    expect(canvasRingSink(on(2), layers, 5000)).toBeUndefined();
  });

  it("waits for the size on screen to hold: a zoom still moving draws live", () => {
    vi.stubGlobal("document", {});
    const at = 100_000;
    // A new size: live until it has held.
    expect(canvasRingSink(on(1.5), layers, at)).toBeUndefined();
    expect(
      canvasRingSink(on(1.5), layers, at + RING_SETTLE_MS - 1),
    ).toBeUndefined();
    expect(canvasRingSink(on(1.5), layers, at + RING_SETTLE_MS)?.res).toBe(1.5);
    // The zoom moves again: live again.
    expect(
      canvasRingSink(on(1.6), layers, at + 2 * RING_SETTLE_MS),
    ).toBeUndefined();
  });

  it("puts a halo's pictures on the halo's own layers, which the Plaza keeps off pets, and any other ring's on the effect's", () => {
    vi.stubGlobal("document", {});
    const at = 300_000;
    const drawn: string[] = [];
    const named = (name: string) =>
      ({ image: () => drawn.push(name) }) as never;
    const pair = (name: string) => ({
      under: named(`${name} under`),
      front: named(`${name} front`),
    });
    canvasRingSink(on(4), pair("effect"), at, pair("halo"));
    const s = canvasRingSink(
      on(4),
      pair("effect"),
      at + RING_SETTLE_MS,
      pair("halo"),
    )!;
    const picture = { canvas: {} as HTMLCanvasElement, key: "k" };
    const ring: BakedRing = {
      key: "k",
      under: picture,
      front: picture,
      ox: 0,
      oy: 0,
      res: 4,
    };
    s.place(ring, 0, 0, 1, "halo");
    expect(drawn).toEqual(["halo under", "halo front"]);
    drawn.length = 0;
    s.place(ring, 0, 0, 1);
    expect(drawn).toEqual(["effect under", "effect front"]);
  });

  it("gives none while pictures are off", () => {
    vi.stubGlobal("document", {});
    const at = 200_000;
    canvasRingSink(on(3), layers, at);
    setRingPictures(false);
    expect(
      canvasRingSink(on(3), layers, at + 2 * RING_SETTLE_MS),
    ).toBeUndefined();
  });
});

describe("sizes in a ring's key", () => {
  it("are told apart to a hundredth of a pixel", () => {
    expect(ringRes(2.3456)).toBe(2.35);
    expect(ringSize(61.234)).toBe(6123);
    expect(ringSize(61.236)).toBe(6124);
  });
});
