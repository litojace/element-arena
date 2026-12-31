/**
 * What Sunfire Pillar leaves (floor-marks/track.ts): one burnt track as wide
 * as its lava, along the way it really went, and never past it.
 */
import { describe, expect, it } from "vitest";
import { BROKEN_SLABS } from "../../apps/client/src/floor-marks/looks/burnt-track";
import {
  eachSlabNear,
  type Slab,
} from "../../apps/client/src/floor-marks/paving";
import {
  Track,
  onceEach,
  type Covered,
  type TrackLook,
} from "../../apps/client/src/floor-marks/track";
import { area, paper } from "./flat-shapes";

const R = 90,
  FRAME = 1 / 30,
  SPEED = 200;
/** Round a bend: right, then down, then back, in 2.6 s, as long as it burns. */
const TURNS = [
  { x: 200, y: 0 },
  { x: 200, y: 130 },
  { x: 30, y: 220 },
];
/** Drives a pillar round the bend; every place it stood at, and the track. */
function walk(look: TrackLook, plain = false) {
  const track = new Track(R, look),
    { g, shapes } = paper(),
    way = [{ x: 0, y: 0 }];
  for (const to of TURNS)
    for (;;) {
      const at = way[way.length - 1],
        left = Math.hypot(to.x - at.x, to.y - at.y);
      if (left < 1) break;
      const on = Math.min(1, (SPEED * FRAME) / left);
      way.push({ x: at.x + (to.x - at.x) * on, y: at.y + (to.y - at.y) * on });
    }
  for (const at of way) {
    shapes.length = 0;
    track.cover(at);
    track.pass(FRAME);
    track.paint(g, plain);
  }
  /** Lets this much time pass; what the last frame painted. */
  const after = (seconds: number) => {
    for (let t = 0; t < seconds; t += FRAME) {
      shapes.length = 0;
      track.pass(FRAME);
      track.paint(g, plain);
    }
    return [...shapes];
  };
  return { track, way, after };
}
const nearest = (way: { x: number; y: number }[], x: number, y: number) =>
  Math.min(...way.map((p) => Math.hypot(p.x - x, p.y - y)));
const redder = (color: number) => (color >> 16) - (color & 0xff) > 60;
function slabsNear(at: { x: number; y: number }, r: number) {
  const found: Slab[] = [];
  eachSlabNear(at, r, (slab) => found.push(slab));
  return found;
}

describe("the floor cut into slabs", () => {
  it("leaves no gap and no overlap: the slabs fill the ground they lie on", () => {
    const all = slabsNear({ x: 400, y: 300 }, 400),
      inside = all.filter(
        ({ middle }) => Math.hypot(middle.x - 400, middle.y - 300) < 300,
      ),
      filled = inside.reduce((sum, s) => sum + area(s.corners), 0);
    expect(new Set(all.map((s) => s.key)).size).toBe(all.length);
    expect(Math.abs(filled / (Math.PI * 300 ** 2) - 1)).toBeLessThan(0.03);
  });
});

describe("what Sunfire Pillar leaves in the floor", () => {
  it("never lies past what the lava covered", () => {
    const { way, after } = walk(BROKEN_SLABS);
    for (const { x, y } of after(0.2).flatMap((s) => s.points))
      expect(nearest(way, x, y)).toBeLessThanOrEqual(R);
  });

  it("is one track nearly as wide as the lava, bends included", () => {
    let seen: Covered[] = [];
    const { way } = walk((_g, { slabs }) => (seen = [...slabs]));
    const has = new Set(seen.map((c) => c.slab.key));
    for (const at of way)
      for (const slab of slabsNear(at, R))
        if (Math.hypot(slab.middle.x - at.x, slab.middle.y - at.y) < 0.75 * R)
          expect(has.has(slab.key), `${slab.key}`).toBe(true);
    expect(has.size).toBe(seen.length);
  });

  it("is cold and matt a second after it was left", () => {
    const { after } = walk(BROKEN_SLABS);
    expect(after(0.05).some((s) => redder(s.color))).toBe(true);
    expect(after(1).filter((s) => redder(s.color))).toEqual([]);
  });

  it("never glows on Low", () => {
    expect(
      walk(BROKEN_SLABS, true)
        .after(0.05)
        .filter((s) => redder(s.color)),
    ).toEqual([]);
  });

  // Bed, edge and face on top of each other took frames half as long again.
  it("paints no pixel of the floor more than about once", () => {
    let slabs: Covered[] = [];
    const { after } = walk((g, view) => {
      slabs = [...view.slabs];
      BROKEN_SLABS(g, { ...view, slabs });
    });
    for (const seconds of [0.05, 1.5]) {
      const painted = after(seconds).reduce(
          (sum, s) => sum + area(s.points),
          0,
        ),
        covered = slabs.reduce((sum, c) => sum + area(c.slab.corners), 0);
      expect(painted / covered).toBeLessThan(1.15);
      expect(painted / covered).toBeGreaterThan(0.6);
    }
  });

  it("leaves out only what the lava lies on now", () => {
    let slabs: Covered[] = [];
    const { way, after } = walk((_g, view) => (slabs = [...view.slabs]));
    const at = way[way.length - 1],
      hidden = slabs.filter((c) => c.hidden);
    expect(hidden.length).toBeGreaterThan(3);
    for (const { slab } of hidden)
      for (const p of slab.corners)
        expect(Math.hypot(p.x - at.x, p.y - at.y)).toBeLessThan(0.9 * R);
    after(3 * FRAME);
    expect(slabs.filter((c) => c.hidden)).toEqual([]);
  });

  it("paints a slab two pillars went over once, and jumps at no moment", () => {
    const covered = (c: Partial<Covered>): Covered => ({
        slab: slabsNear({ x: 0, y: 0 }, 40)[0],
        ...{ left: 0, age: 1, alpha: 1, under: 0, heavy: 0, aside: 0 },
        ...{ hidden: false, fits: 1, dx: 0, dy: 0 },
        ...c,
      }),
      together = (...all: Covered[]) => [...onceEach(all.map((c) => [c]))],
      young = covered({ age: 0.2, aside: 0.6, heavy: 0.1 });
    expect(together(young, young)).toHaveLength(1);
    // The older one, right before it is gone.
    const [last] = together(covered({ age: 3.4, alpha: 0, heavy: 1 }), young);
    expect(last).toMatchObject({ alpha: 1, age: 0.2, heavy: 0.1 });
    expect(last.aside).toBeCloseTo(0.6);
    // Pieces lie where their own track's edge is.
    expect(together(young, covered({ fits: 0.6 }))).toHaveLength(2);
  });

  it("goes slab by slab, with a fade, and then lets go of the floor", () => {
    const last = new Map<number, number>();
    const { track, after } = walk((_g, { slabs }) => {
      for (const { slab, alpha } of slabs) {
        const before = last.get(slab.key) ?? 1;
        expect(Math.abs(alpha - before)).toBeLessThan(0.06);
        last.set(slab.key, alpha);
      }
    });
    after(3);
    expect(track.over).toBe(false);
    after(0.6);
    expect(track.over).toBe(true);
    expect([...last.values()].every((alpha) => alpha < 0.06)).toBe(true);
  });
});
