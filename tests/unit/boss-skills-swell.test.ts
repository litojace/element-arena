// The water Tidelotl throws round itself is drawn live, a solid in slices: it
// must close without a seam and stay within what hits.
import { describe, expect, it } from "vitest";
import {
  drawRingOut,
  drawSwell,
  drawThrownOut,
  thrownShape,
} from "../../apps/client/src/boss-skills/tidelotl/swell";
import {
  drawSweep,
  SWEEP_LIFE,
} from "../../apps/client/src/boss-skills/tidelotl/sweep";
import {
  drawFlood,
  drawTide,
} from "../../apps/client/src/boss-skills/tidelotl/tide";
import { highTideSeconds } from "../../packages/shared/src/raid";
import { cast, type Flat, pictured } from "./boss-skills-stage";

type Pt = { x: number; y: number };
const C = { x: 800, y: 450 };
const TAU = Math.PI * 2;
const drawn = (
  draw: Parameters<typeof pictured>[2],
  { low = false, calm = false } = {},
) => {
  const flat: Required<Flat> = {
    circles: [],
    boxes: [],
    rings: [],
    triangles: [],
  };
  pictured(low, { boss: "tidewyrm", flat, calm }, draw);
  return flat;
};
const key = (p: Pt) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
const far = (p: Pt) => Math.hypot(p.x - C.x, p.y - C.y);

describe("Tidelotl's rings of water", () => {
  it.each([false, true])("a whole ring has no seam (Low: %s)", (low) => {
    const { triangles } = drawn(
        (stage) =>
          drawSwell(
            stage,
            { ...C, radius: 200, high: 30, head: 0, arc: TAU, seed: 3 },
            1,
          ),
        { low },
      ),
      // Every edge that runs up the wave belongs to two slices.
      touched = new Map<string, number>();
    for (const t of triangles)
      for (const p of t) touched.set(key(p), (touched.get(key(p)) ?? 0) + 1);
    expect(triangles.length).toBeGreaterThan(300);
    expect(Math.min(...touched.values())).toBeGreaterThanOrEqual(3);
  });
  it("a ring of water runs out once, and is gone", () => {
    const reach = (u: number) =>
      Math.max(
        0,
        ...drawn((stage) =>
          drawRingOut(stage, { ...C, seed: 1 }, u, {
            reach: [70, 330],
            high: 34,
          }),
        )
          .triangles.flat()
          .map((p) => Math.abs(p.x - C.x)),
      );
    const seen = [0.1, 0.3, 0.6, 0.95].map(reach);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen.at(-1)).toBeLessThanOrEqual(330);
    expect(reach(1)).toBe(0);
  });
  const thrown = (u: number) =>
    drawn((stage) =>
      drawThrownOut(stage, { ...C, seed: 931 }, u, {
        reach: [70, 330],
        high: 44,
      }),
    ).triangles;
  it("water thrown outward is no hoop: a wall toward us, low behind", () => {
    for (const seed of [931, 962, 993]) {
      const shape = thrownShape(seed, 0),
        high = (from: number) => {
          const ups = Array.from(
            { length: 60 },
            (_, i) => shape(from + (i / 60) * Math.PI).up,
          );
          return ups.reduce((a, b) => a + b) / ups.length;
        };
      // Down the screen is toward us.
      expect(high(0)).toBeGreaterThan(high(Math.PI) * 1.4);
      expect(shape(0).up).toBeCloseTo(shape(TAU).up);
    }
  });
  it("and it tears as it spreads", () => {
    const parts = [0.2, 0.5, 0.7].map((u) => thrown(u).length);
    expect(parts[1]).toBeLessThanOrEqual(parts[0]);
    expect(parts[2]).toBeLessThan(parts[0] * 0.8);
    expect(parts[2]).toBeGreaterThan(0);
  });
  const sweep = (age: number, calm = false) =>
    drawn(
      (stage) =>
        drawSweep(stage, {
          key: "7",
          cast: cast("slam", { radius: 130 }),
          age,
          kept: {},
        } as never),
      { calm },
    );
  it("the sweep wets its whole circle at once, and never past it", () => {
    expect(sweep(0.02).circles).toContainEqual({ ...C, r: 130 });
    for (const age of [0.02, 0.2, 0.4])
      for (const p of sweep(age).triangles.flat())
        // The floor's own edge: what stands up leans up the screen only.
        if (p.y > C.y) expect(far(p)).toBeLessThanOrEqual(130.01);
  });
  it("the crescent goes round, and nothing hangs on after it", () => {
    const middle = (age: number) => {
      const pts = sweep(age).triangles.flat();
      return Math.atan2(
        pts.reduce((sum, p) => sum + p.y - C.y, 0),
        pts.reduce((sum, p) => sum + p.x - C.x, 0),
      );
    };
    const turned = (middle(0.35) - middle(0.2) + TAU) % TAU;
    expect(turned).toBeGreaterThan(1);
    expect(turned).toBeLessThan(3);
    expect(sweep(0.7).triangles).toEqual([]);
    expect(sweep(SWEEP_LIFE).circles).toEqual([]);
  });
});

describe("High Tide's edge of foam", () => {
  const edge = (trait: string | undefined, since: number) => {
    const lasts = highTideSeconds(trait as never);
    return pictured(
      false,
      {
        boss: "tidewyrm",
        time: 10 + since,
        raid: { seed: 1, trait, floodUntil: 10 + lasts },
      },
      (stage) =>
        drawFlood(stage, {
          key: "7",
          cast: cast("hightide"),
          age: since,
          kept: {},
        }),
    ).map(({ x, y }) => [Math.round(x), Math.round(y)]);
  };
  it("is where the server has the water, in a Spring Tide too", () => {
    expect(highTideSeconds("spring-tide" as never)).toBeGreaterThan(
      highTideSeconds(undefined),
    );
    for (const since of [0.1, 0.3, 0.6])
      expect(edge("spring-tide", since)).toEqual(edge(undefined, since));
    // All in when the server says so: it goes no further after.
    expect(edge(undefined, 0.6)).toEqual(edge(undefined, 0.9));
    expect(edge(undefined, 0.3)).not.toEqual(edge(undefined, 0.6));
  });
});

describe("the little waves on High Tide", () => {
  const isle = { x: 500, y: 300, radius: 90 };
  const crests = (time: number, low = false) => {
    const flat: Flat = { circles: [], boxes: [], arcs: [] };
    pictured(
      low,
      {
        boss: "tidewyrm",
        flat,
        time,
        raid: { seed: 1, floodUntil: 13, islands: [isle] },
      },
      drawTide,
    );
    return flat.arcs!;
  };
  it("are scattered, of several sizes, and never a grid", () => {
    const all = crests(11);
    expect(all.length).toBeGreaterThan(30);
    expect(new Set(all.map((c) => c.r)).size).toBeGreaterThanOrEqual(3);
    // In a grid whole rows share a height.
    expect(new Set(all.map((c) => Math.round(c.y))).size).toBeGreaterThan(
      all.length * 0.8,
    );
    expect(crests(11, true).length).toBeLessThan(all.length);
  });
  it("leave a dry island's sand alone", () => {
    for (const time of [9, 10, 11, 12])
      for (const c of crests(time))
        expect(Math.hypot(c.x - isle.x, c.y - isle.y) - c.r).toBeGreaterThan(
          isle.radius,
        );
  });
});
