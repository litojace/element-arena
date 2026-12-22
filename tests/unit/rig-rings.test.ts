import { afterEach, describe, expect, it } from "vitest";
import type Phaser from "phaser";
import { RIG_TIER } from "../../apps/client/src/animation/rig-depth";
import {
  RigRings,
  drawnOnCanvas,
} from "../../apps/client/src/animation/rig-rings";
import {
  RING_SETTLE_MS,
  setRingPictures,
  type BakedRing,
} from "../../apps/client/src/skins/ring-bake";

/**
 * A stage rig's ring pictures and the layers over them
 * (animation/rig-rings.ts): which of the rig's layers a picture opens a
 * tier over, and that the tiers keep the rig's own order (rig-depth.ts: a
 * back halo over the body and under the fighter's pet). That a picture
 * looks like the drawing is checked in the browser
 * (tests/visual/ring-bake.spec.ts).
 */

interface Made {
  kind: "image" | "graphics";
  depth: number;
  visible: boolean;
}
/** A scene that makes stand-in pictures and layers, and notes them. */
function scene(renderer: object = {}) {
  const made: Made[] = [];
  const make = (kind: Made["kind"]) => {
    const o: Made & Record<string, unknown> = { kind, depth: 0, visible: true };
    const chain =
      (set: (...args: never[]) => void) =>
      (...args: never[]) => (set(...args), o);
    Object.assign(o, {
      setDepth: chain((d: number) => (o.depth = d)),
      setVisible: chain((v: boolean) => (o.visible = v)),
      setTexture: chain(() => {}),
      setOrigin: chain(() => {}),
      setScale: chain(() => {}),
      setPosition: chain(() => {}),
      setAlpha: chain(() => {}),
      clear: chain(() => {}),
      destroy: chain(() => {}),
    });
    made.push(o);
    return o;
  };
  const s = {
    sys: { game: { renderer } },
    add: { image: () => make("image"), graphics: () => make("graphics") },
  } as unknown as Phaser.Scene;
  return { scene: s, made };
}
const layer = (name: string) =>
  ({ name }) as unknown as Phaser.GameObjects.Graphics;
const picture = (key: string) => ({
  canvas: { width: 10, height: 10 } as HTMLCanvasElement,
  key,
});
const ring = (key: string, sides: ("under" | "front")[]): BakedRing => ({
  key,
  under: sides.includes("under") ? picture(`${key}|under`) : undefined,
  front: sides.includes("front") ? picture(`${key}|front`) : undefined,
  ox: 5,
  oy: 5,
  res: 2,
});
/** A rig's rings at depth 2, and a frame's sink once its size has held. */
function rings() {
  const { scene: s, made } = scene();
  const r = new RigRings(s);
  r.setDepths({
    under: 2 + RIG_TIER.under,
    halo: 2 + RIG_TIER.halo,
    over: 2 + RIG_TIER.front,
  });
  const fx = { g: layer("g"), under: layer("under"), halo: layer("halo") };
  expect(r.sink(fx, 2, 1000)).toBeUndefined();
  const sink = r.sink(fx, 2, 1000 + RING_SETTLE_MS)!;
  return { r, fx, sink, made };
}

afterEach(() => setRingPictures(true));

describe("where a stage draws", () => {
  it("is a 2D canvas, not WebGL: only there are rings pictures", () => {
    expect(drawnOnCanvas(scene({}).scene)).toBe(true);
    expect(drawnOnCanvas(scene({ gl: {} }).scene)).toBe(false);
  });
});

describe("a rig's ring pictures", () => {
  it("puts a halo's near side over the halo's layer and under the pet's tier, and moves the frame on to the layer over it", () => {
    const { fx, sink, made } = rings();
    const before = { ...fx };
    sink.place(ring("halo", ["front"]), 0, 0, 1, "halo");
    const [pic, over] = made;
    expect([pic.kind, over.kind]).toEqual(["image", "graphics"]);
    expect(pic.depth).toBeGreaterThan(2 + RIG_TIER.halo);
    expect(over.depth).toBeGreaterThan(pic.depth);
    expect(over.depth).toBeLessThan(2 + RIG_TIER.pet);
    expect(fx.halo).toBe(over);
    // The front effects and the layer behind are where they were.
    expect(fx.g).toBe(before.g);
    expect(fx.under).toBe(before.under);
  });

  it("puts a halo's far side behind the fighter, with the rest of what is behind", () => {
    const { fx, sink, made } = rings();
    sink.place(ring("halo", ["under", "front"]), 0, 0, 1, "halo");
    const [behind, overBehind, near] = made;
    expect(behind.depth).toBeGreaterThan(2 + RIG_TIER.under);
    expect(overBehind.depth).toBeLessThan(2);
    expect(fx.under).toBe(overBehind);
    expect(near.depth).toBeGreaterThan(2 + RIG_TIER.halo);
  });

  it("puts any other ring's near side over the front effects", () => {
    const { fx, sink, made } = rings();
    sink.place(ring("ground", ["front"]), 0, 0, 1);
    expect(made[0].depth).toBeGreaterThan(2 + RIG_TIER.front);
    expect(fx.g).toBe(made[1]);
    expect(fx.halo).toMatchObject({ name: "halo" });
  });

  it("stacks a side's pictures in the order they were placed, each under the layer the frame draws on next", () => {
    const { sink, made, r } = rings();
    sink.place(ring("a", ["under"]), 0, 0, 1);
    sink.place(ring("b", ["under"]), 0, 0, 1);
    const depths = made.map((m) => m.depth);
    expect(depths).toEqual([...depths].sort((x, y) => x - y));
    expect(new Set(depths).size).toBe(4);
    expect(r.top("under")).toBe(made[3]);
    // A new frame starts with no picture placed.
    r.begin();
    expect(r.top("under")).toBeUndefined();
    expect(made[0].visible).toBe(false);
  });

  it("gives no sink while pictures are off: the rings draw live", () => {
    const { r, fx } = rings();
    setRingPictures(false);
    expect(r.sink(fx, 2, 9000)).toBeUndefined();
  });
});
