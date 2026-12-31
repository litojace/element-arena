import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  RESTING_FRAMES,
  StillGround,
} from "../../apps/client/src/plaza/still-ground";

/*
 * The Plaza's ground is enlarged over the whole screen: drawn afresh only
 * while the camera moves (a phone standing in the Plaza ran hot, 24 Dec).
 */
type Camera = { a: number; e: number; f: number };
const camera = (e = 0, f = 0, a = 1.6): Camera => ({ a, e, f });

/** A canvas context that only remembers its transform and what it copied. */
function context(width = 1664, height = 768) {
  let at = camera();
  const g = {
    canvas: { width, height },
    imageSmoothingQuality: "high",
    imageSmoothingEnabled: true,
    copied: 0,
    getTransform: () => at,
    setTransform: (m: Camera | number) => {
      if (typeof m === "object") at = m;
    },
    drawImage: () => void g.copied++,
    save() {},
    restore() {},
  };
  return g;
}

describe("the Plaza's ground while the camera rests", () => {
  let layers: ReturnType<typeof context>[];
  beforeEach(() => {
    layers = [];
    vi.stubGlobal("document", {
      createElement: () => {
        const g = context(0, 0);
        layers.push(g);
        return Object.assign(g.canvas, { getContext: () => g });
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  /** Draw a frame for each camera; how often the ground itself was drawn. */
  const play = (
    ground: StillGround,
    g: ReturnType<typeof context>,
    cameras: Camera[],
  ) => {
    let drawn = 0;
    for (const at of cameras) {
      g.setTransform(at);
      ground.draw(g as unknown as CanvasRenderingContext2D, () => drawn++);
    }
    return drawn;
  };
  const still = (n: number, at = camera(5, 7)) => Array(n).fill(at) as Camera[];

  it("draws the ground once more, then copies it, for a minute's rest", () => {
    const g = context();
    // The first frame, the frames that show it rests, and the kept picture.
    expect(play(new StillGround(), g, still(3600))).toBe(RESTING_FRAMES + 1);
    expect(g.copied).toBe(3600 - RESTING_FRAMES);
    expect(layers).toHaveLength(1);
  });

  it("draws every frame of a walk, from its first", () => {
    const g = context(),
      ground = new StillGround();
    play(ground, g, still(60));
    const copied = g.copied,
      walk = Array.from({ length: 60 }, (_, i) => camera(5 + (i + 1) * 0.5, 7));
    expect(play(ground, g, walk)).toBe(60);
    expect(g.copied).toBe(copied);
  });

  it("draws every frame of a zoom", () => {
    const zoom = Array.from({ length: 60 }, (_, i) =>
      camera(5, 7, 1.6 + i / 1e3),
    );
    expect(play(new StillGround(), context(), zoom)).toBe(60);
  });

  it("never strays from a camera that creeps", () => {
    // Slower than a step that counts as moving, for a long time.
    const g = context(),
      creep = Array.from({ length: 1000 }, (_, i) => camera(5 + i * 0.001, 7));
    const drawn = play(new StillGround(), g, creep);
    // One px of creep in all: kept again every 0.02 px of it.
    expect(drawn).toBeGreaterThan(40);
    expect(drawn).toBeLessThan(80);
  });

  it("draws afresh after the screen's size changes, and after a release", () => {
    const g = context(),
      ground = new StillGround();
    play(ground, g, still(60));
    g.canvas.width = 1500;
    expect(play(ground, g, still(5))).toBe(1);
    ground.release();
    expect(play(ground, g, still(60))).toBe(RESTING_FRAMES + 1);
  });
});
