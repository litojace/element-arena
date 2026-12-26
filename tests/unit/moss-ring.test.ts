import { describe, expect, it } from "vitest";
import { MOSS, PLATES } from "@arena/shared";
import { groundHeight } from "../../packages/shared/src/world-art";
import {
  BATTLE_SHADOW_FLAT,
  SHADOW_HALF,
} from "../../apps/client/src/battle/fighter-shadow";
import {
  MossRing,
  type MossUnder,
} from "../../apps/client/src/battle/moss-ring";
import {
  drawPassiveCount,
  type PassiveCount,
} from "../../apps/client/src/battle/passive-marks";
import { drawCarriedGems } from "../../apps/client/src/battle/rush-gems";
import { footprintScale } from "../../apps/client/src/ground";

interface Point {
  x: number;
  y: number;
}
/** A Graphics that records what is filled, and how strongly. */
function recorder() {
  const shapes: { points: Point[]; alpha: number }[] = [];
  let alpha = 1;
  const g: any = {
    fillStyle: (_c: number, a = 1) => ((alpha = a), g),
    lineStyle: () => g,
    strokePoints: () => g,
    fillPoints: (points: Point[]) => (shapes.push({ points, alpha }), g),
    fillCircle: (x: number, y: number, r: number) => (
      shapes.push({
        points: [
          { x: x - r, y: y - r },
          { x: x + r, y: y + r },
        ],
        alpha,
      }),
      g
    ),
  };
  return { g, shapes };
}
const extent = (points: Point[]) => {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
};
const HALF = SHADOW_HALF * footprintScale("mossloth");
const AT: MossUnder = {
  id: "me",
  x: 700,
  feetY: 420,
  halfWidth: HALF,
  stacks: MOSS.max,
  vx: 0,
  vy: 0,
  alpha: 1,
  now: 0,
};
/** The frame drawn once `under` has held for `ms`, in 60 fps frames. */
function after(ring: MossRing, under: MossUnder, ms: number) {
  let shapes: ReturnType<typeof recorder>["shapes"] = [];
  for (let t = 0; t <= ms; t += 1000 / 60) {
    const r = recorder();
    ring.draw(r.g, { ...under, now: under.now + t });
    shapes = r.shapes;
  }
  return shapes;
}
/** A tuft is three shapes: its shade, its cushion and its lit top. */
const PER_TUFT = 3;

describe("Mossloth's moss", () => {
  // owner, 22 Dec: the green ring hung out below the shadow ("vòng màu xanh
  // lá dưới chân sloth bị gì"), 10 px under the ground it should lie on.
  it("lies round the shadow: centred on it, on its plane, at its rim", () => {
    const all = extent(
      after(new MossRing(), AT, 1000).flatMap((s) => s.points),
    );
    expect(Math.abs(all.x - AT.x)).toBeLessThan(1.5);
    expect(Math.abs(all.y - AT.feetY)).toBeLessThan(2.5);
    // Its rim, give or take a tuft.
    expect(all.right - AT.x).toBeGreaterThan(HALF);
    expect(all.right - AT.x).toBeLessThan(HALF + 8);
    expect(all.bottom - AT.feetY).toBeGreaterThan(HALF * BATTLE_SHADOW_FLAT);
    // Clear of the ring every fighter stands in.
    expect(all.right - AT.x).toBeLessThan(36);
    expect(all.bottom - AT.feetY).toBeLessThan(groundHeight(72) / 2 - 2);
  });

  it("goes where its fighter's ground goes", () => {
    const here = after(new MossRing(), AT, 1000),
      there = after(new MossRing(), { ...AT, x: 90, feetY: 77 }, 1000);
    there.forEach((s, i) =>
      s.points.forEach((p, j) => {
        expect(p.x - 90).toBeCloseTo(here[i]!.points[j]!.x - AT.x, 6);
        expect(p.y - 77).toBeCloseTo(here[i]!.points[j]!.y - AT.feetY, 6);
      }),
    );
  });

  it("grows three tufts a stack, and none without moss", () => {
    for (let stacks = 0; stacks <= MOSS.max; stacks++)
      expect(after(new MossRing(), { ...AT, stacks }, 1000)).toHaveLength(
        stacks * 3 * PER_TUFT,
      );
  });

  it("comes and goes by fading, a tuft at a time", () => {
    const ring = new MossRing();
    let last = new Map<number, number>(),
      now = 0;
    const counts = new Set<number>();
    for (const stacks of [1, 2, 3, 4, 5, 4, 3, 2, 1, 0])
      for (let f = 0; f < 36; f++, now += 1000 / 60) {
        const { g, shapes } = recorder();
        ring.draw(g, { ...AT, stacks, now, vx: stacks < 5 ? 150 : 0 });
        counts.add(shapes.length / PER_TUFT);
        const total = shapes.reduce((sum, s) => sum + s.alpha, 0);
        const was = last.get(0) ?? 0;
        // Three tufts, three shapes each: a blink would be about 8 at once.
        expect(Math.abs(total - was)).toBeLessThan(1.2);
        last = new Map([[0, total]]);
      }
    // Single tufts, not whole stacks, come and go.
    expect(counts.size).toBeGreaterThan(MOSS.max + 1);
    expect(last.get(0)).toBe(0);
  });
});

describe("the counters under the feet", () => {
  it.each([
    ["low on health", false, 80],
    ["an Echo's ring", true, 88],
  ])("sit centred and clear of the ring: %s", (_name, echo, ring) => {
    const at = { x: 700, feetY: 420, echo },
      edge = at.feetY + groundHeight(ring) / 2;
    const counts: PassiveCount[] = [{ moss: MOSS.max }, { plates: PLATES.max }];
    for (const count of counts) {
      // Over what moves lay on the floor, or Tunnel's turf buries it.
      const { g, shapes } = recorder();
      drawPassiveCount({ floorSolid: g }, at, count);
      const all = extent(shapes.flatMap((s) => s.points));
      expect(all.x).toBeCloseTo(at.x, 6);
      expect(all.top).toBeGreaterThan(edge);
    }
  });

  // Over the head, the health bar hid them (22 Dec).
  it.each([
    ["voltkit", undefined],
    ["pangrove", { plates: PLATES.max }],
    ["mossloth", { moss: MOSS.max }],
  ] as const)(
    "carried gems sit clear of the ring and of %s's counter",
    (id, own) => {
      for (const [echo, ring] of [
        [false, 80],
        [true, 88],
      ] as const)
        for (const gems of [1, 3, 9]) {
          const at = { x: 700, feetY: 420, echo };
          const counter = recorder(),
            carried = recorder();
          if (own) drawPassiveCount({ floorSolid: counter.g }, at, own);
          drawCarriedGems(
            carried.g,
            { id: "me", allied: () => true },
            { id: "me", character: id, statuses: [], gems } as any,
            at,
          );
          expect(carried.shapes).toHaveLength(Math.min(gems, 6));
          const row = extent(carried.shapes.flatMap((s) => s.points));
          expect(row.x).toBeCloseTo(at.x, 6);
          expect(row.right - row.left).toBeLessThan(ring);
          expect(row.top).toBeGreaterThan(at.feetY + groundHeight(ring) / 2);
          if (own)
            expect(row.top).toBeGreaterThan(
              extent(counter.shapes.flatMap((s) => s.points)).bottom,
            );
        }
    },
  );

  it("two fighters side by side: whose gems are whose shows", () => {
    const row = (x: number, gems: number) => {
      const { g, shapes } = recorder();
      drawCarriedGems(
        g,
        { id: "me", allied: () => true },
        { id: "me", character: "voltkit", statuses: [], gems } as any,
        { x, feetY: 420 },
      );
      return shapes.map((s) => extent(s.points));
    };
    const [a, b] = [row(700, 3), row(744, 5)];
    const within = a[1].left - a[0].right;
    expect(within).toBeGreaterThan(0);
    expect(b[0].left - a[2].right).toBeGreaterThan(5 * within);
  });
});
