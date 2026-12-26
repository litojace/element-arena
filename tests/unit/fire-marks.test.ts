/**
 * What fire leaves in the floor (floor-marks/looks/fire.ts): inside of what it
 * hit, and matt as soon as it is over.
 */
import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, RULES, type Ability } from "@arena/shared";
import { EMBERWING as E } from "../../packages/shared/src/raid";
import {
  BURN_LIFE,
  burnsOf,
} from "../../apps/client/src/boss-skills/lumiwick/burn";
import { singedBy } from "../../apps/client/src/boss-skills/lumiwick/ring-trail";
import {
  BURNT_DENT,
  SCORCH,
  SINGED,
  SINGED_STONE,
  blotsOn,
} from "../../apps/client/src/floor-marks/looks/fire";
import { viewOf, type MarkLook } from "../../apps/client/src/floor-marks/mark";
import { fxFor } from "../../apps/client/src/fx-engine";
import { shotOn } from "../../apps/client/src/fx-kits";
import { skillFxKit } from "../../apps/client/src/skill-fx";
import { area, paper } from "./flat-shapes";
import { fakeScene } from "./ultimate-scene";

const ROUNDING = 1e-6;
const LOOKS: [string, MarkLook][] = [
  ["a scorch", SCORCH],
  ["a burnt dent", BURNT_DENT],
  ["a singe", SINGED],
  ["a singe on dark stone", SINGED_STONE],
];
/** One frame of a mark of `look`, `age` seconds old. */
function painted(look: MarkLook, age: number, plain = false) {
  const { scene, graphics, paints, outlines, ellipses } = fakeScene();
  void scene;
  look.paint(
    graphics(),
    viewOf(
      { look, x: 0, y: 0, r: 80, color: 0xff7a22 },
      { seed: 2, age, life: look.life, alpha: 1, plain },
    ),
  );
  return { paints, outlines, ellipses };
}
const redder = (color: number) => (color >> 16) - (color & 0xff) > 120;

describe("the marks fire leaves", () => {
  it.each(LOOKS)("%s stays inside the hit", (_, look) => {
    for (const p of painted(look, 0.2).outlines.flat())
      expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(80 + ROUNDING);
  });
  it.each(LOOKS)("%s is matt half a second after the blow", (_, look) => {
    expect(painted(look, 0.55).paints.filter(redder)).toEqual([]);
  });
  it.each(LOOKS)(
    "%s thins out to nothing: no flat shape near its edge",
    (_, look) => {
      const r = 80;
      for (const seed of [0, 1, 2, 3]) {
        const { g, shapes } = paper();
        look.paint(
          g,
          viewOf(
            { look, x: 0, y: 0, r },
            { seed, age: 1, life: look.life, alpha: 1, plain: true },
          ),
        );
        const wide = shapes.filter(({ points }) => area(points) > 200);
        expect(wide.length).toBeGreaterThan(0);
        for (const { x, y } of wide.flatMap(({ points }) => points))
          expect(Math.hypot(x, y)).toBeLessThan(0.75 * r);
      }
    },
  );
  it("a scorch still has embers in it as it is struck, but not on Low", () => {
    expect(painted(SCORCH, 0.05).ellipses.length).toBeGreaterThan(3);
    expect(painted(SCORCH, 0.05, true).ellipses).toEqual([]);
  });

  it.each([false, true])(
    "a strip's singe is one trail, never a row of dots (plain: %s)",
    (plain) => {
      for (const [r, long] of [
        [16, 200],
        [28, 240],
        [40, 500],
      ])
        for (const seed of [0, 23, 46, 69]) {
          const blots = blotsOn({ r, angle: 0, spread: 0, long }, seed, plain);
          // Each fades from 0.7 of its reach outward.
          blots.slice(1).forEach((b, i) => {
            const a = blots[i];
            expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(
              0.85 * (a.r + b.r),
            );
          });
        }
    },
  );
  it.each([false, true])(
    "a cone's singe stays in the cone (plain: %s)",
    (plain) => {
      const angle = 2.2;
      for (const [r, spread] of [
        [216, 0.62],
        [230, 1.1],
        [300, 0.3],
      ])
        for (const seed of [0, 23, 46, 69])
          for (const b of blotsOn({ r, angle, spread, long: 0 }, seed, plain)) {
            const out = Math.hypot(b.x, b.y),
              off = Math.acos(Math.cos(Math.atan2(b.y, b.x) - angle));
            expect(b.r).toBeGreaterThan(8);
            expect(out + b.r).toBeLessThanOrEqual(r + ROUNDING);
            expect(off + Math.asin(b.r / out)).toBeLessThanOrEqual(
              spread + ROUNDING,
            );
          }
    },
  );
  it.each([false, true])(
    "a strip's stays in the strip (plain: %s)",
    (plain) => {
      const [r, long, angle] = [28, 240, 0.7];
      for (const seed of [0, 23, 46, 69])
        for (const b of blotsOn({ r, angle, spread: 0, long }, seed, plain)) {
          const along = b.x * Math.cos(angle) + b.y * Math.sin(angle),
            aside = b.y * Math.cos(angle) - b.x * Math.sin(angle);
          expect(along - b.r).toBeGreaterThanOrEqual(-ROUNDING);
          expect(along + b.r).toBeLessThanOrEqual(long + ROUNDING);
          expect(Math.abs(aside) + b.r).toBeLessThanOrEqual(r + ROUNDING);
        }
    },
  );
});

describe("Magma Leap", () => {
  const leap = CHARACTERS.cindrake.skills.find((a) => a.id === "magma-leap")!,
    reach = leap.explosion!;
  it("scorches the floor inside of its blast", () => {
    const { scene } = fakeScene(),
      mark = vi.spyOn(fxFor(scene), "mark");
    skillFxKit.impact["magma-leap"](scene, leap, 0, 0, 0xff7a22, shotOn(scene));
    expect(mark).toHaveBeenCalledTimes(1);
    expect(mark.mock.calls[0][0].look).toBe(SCORCH);
    expect(mark.mock.calls[0][0].r).toBeLessThan(reach);
  });
  it("throws its lava no further than it hits", () => {
    for (let at = 0; at < 40; at++) {
      const { scene, ellipses } = fakeScene({ moments: [0.55, 0.62, 0.7] });
      skillFxKit.impact["magma-leap"](
        scene,
        leap as Ability,
        at,
        0,
        0xff7a22,
        shotOn(scene),
      );
      for (const [x, , wide] of ellipses.filter(([, , w]) => w < 60))
        expect(Math.abs(x - at) + wide / 2).toBeLessThanOrEqual(reach);
    }
  });
});

describe("what the Flame Ring leaves", () => {
  const ring = (radius: number) => ({ x: 0, y: 0, radius });
  it("lies where it has been, and stays there as it runs on", () => {
    const step = 0.1,
      first = singedBy(ring(400), 0, false),
      later = singedBy(ring(400 + E.ring.speed * step), 0, false);
    expect(first.length).toBeGreaterThan(8);
    for (const spot of first) {
      expect(Math.hypot(spot.x, spot.y)).toBeLessThanOrEqual(400);
      const same = later.find((s) => s.seed === spot.seed);
      if (spot.age + step < 0.85) {
        expect(same).toBeDefined();
        expect(same!.x).toBeCloseTo(spot.x);
        expect(same!.age).toBeCloseTo(spot.age + step);
      }
    }
  });
  it("goes on fading once the ring is gone, until nothing is left", () => {
    const at = (since: number) =>
      singedBy(ring(E.ring.maxRadius), since, false);
    expect(at(0.3).length).toBeLessThan(at(0).length);
    expect(at(BURN_LIFE)).toEqual([]);
  });
  it("is sparser on Low", () => {
    expect(singedBy(ring(600), 0, true).length).toBeLessThan(
      singedBy(ring(600), 0, false).length * 0.6,
    );
  });
});

describe("the burn under Lumiwick's wax", () => {
  const wax = { key: "", kind: "", x: 100, y: 50, before: 0, ran: 9 };
  it("stays inside a pool", () => {
    const burns = burnsOf({ ...wax, radius: 90 });
    expect(burns).toHaveLength(1);
    expect(burns[0]).toMatchObject({ x: 100, y: 50 });
    expect(burns[0].r).toBeLessThan(90);
  });
  it("lies along the dive's lane, and is broken in only where it landed", () => {
    const lane = { ...wax, tx: 400, ty: 450, radius: E.dive.width },
      burns = burnsOf(lane),
      strip = burns.find((m) => m.long)!,
      dent = burns.find((m) => m.look === BURNT_DENT)!;
    expect(burns).toHaveLength(2);
    expect(strip.r).toBeLessThanOrEqual(lane.radius);
    expect(strip.long).toBeCloseTo(500);
    expect(dent).toMatchObject({ x: 400, y: 450 });
    // No further out than the dive hits a body.
    expect(dent.r).toBeLessThanOrEqual(E.dive.width + RULES.radius);
  });
});
