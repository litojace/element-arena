import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  OBSTACLES,
  RULES,
  useObstacles,
  type Ability,
} from "@arena/shared";
import {
  alongLegs,
  comesWithin,
  dashPath,
  headingAt,
  legsOf,
  nearestAlong,
} from "../../apps/client/src/battle/dash-path";
import {
  chargeRun,
  startCharge,
  stopCharge,
} from "../../apps/client/src/fx-bits/charges";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { FxKit } from "../../apps/client/src/fx-kits";
import { burrowRush } from "../../apps/client/src/skill-fx/wombolder/burrow-rush";
import { landslideRuns } from "../../apps/client/src/ultimate-fx/landslide";
import { fakeScene } from "./ultimate-scene";

/** A charge down and to the right that meets a wall and slides down along it. */
const FROM = { x: 500, y: 300 },
  WALL = { x: 600, y: 100, w: 60, h: 700 },
  ANGLE = Math.PI / 4;
const skill = (id: string): Ability =>
  CHARACTERS.wombolder.skills.find((a) => a.id === id)!;
const slide = skill("landslide"),
  burrow = skill("burrow-rush");

beforeEach(() => {
  vi.useFakeTimers({ now: 1000 });
  useObstacles([WALL as never]);
});
afterEach(() => {
  vi.useRealTimers();
  useObstacles(OBSTACLES);
});

describe("a charge that slides along a wall", () => {
  it.each([
    ["Landslide", slide, landslideRuns],
    ["Burrow Rush", burrow, burrowRush.cast!],
  ] as [string, Ability, FxKit["cast"][string]][])(
    "%s's earth goes along the wall with Wombolder",
    (_name, a, cast) => {
      const { scene, outlines } = fakeScene(),
        fx = fxFor(scene),
        legs = legsOf(dashPath(FROM, ANGLE, a)),
        me = { ...FROM },
        frames: { ms: number; draw: (k: number) => void }[] = [];
      expect(legs.length).toBeGreaterThan(1);
      fx.setFighters(new Map([["me", me]]));
      cast(
        scene,
        a,
        ...([FROM.x, FROM.y, ANGLE, 0x9a7b5a] as const),
        (ms, draw) => void frames.push({ ms, draw }),
        fx.follow("me"),
      );
      const [{ ms, draw }] = frames,
        runs = (1000 * a.range) / a.speed;
      let lowest = 0;
      for (let t = 0; t < runs + 100; t += 1000 / 60) {
        Object.assign(me, alongLegs(legs, (t / 1000) * a.speed));
        outlines.length = 0;
        draw(t / ms);
        const drawn = outlines.flat();
        // Heaps lean on the wall's face: none lies in the middle of it.
        expect(
          drawn.reduce((far, p) => Math.max(far, p.x), 0),
          `${Math.round(t)} ms`,
        ).toBeLessThan(WALL.x + WALL.w);
        lowest = drawn.reduce((low, p) => Math.max(low, p.y), lowest);
      }
      expect(lowest).toBeGreaterThan(alongLegs(legs, Infinity)!.y);
    },
  );

  it("is stopped by the one it hits past the corner", () => {
    const scene = {} as never,
      charge = startCharge(scene, slide, FROM.x, FROM.y, ANGLE),
      spot = alongLegs(charge.legs, 350)!;
    vi.advanceTimersByTime((1000 * 300) / slide.speed);
    expect(stopCharge(scene, slide, spot.x, spot.y)).toBeCloseTo(
      Math.PI / 2,
      1,
    );
    expect(charge.stop).toBeCloseTo(350 - 34);
    expect(charge.met).toEqual({ x: spot.x, y: spot.y });
  });

  it("has run as far as its fighter has", () => {
    const charge = startCharge({} as never, slide, FROM.x, FROM.y, ANGLE),
      long = charge.legs.reduce((sum, leg) => sum + leg.length, 0);
    let at = { ...FROM };
    const run = chargeRun(charge, slide, () => at);
    for (let gone = 0; gone <= long; gone += 20) {
      at = alongLegs(charge.legs, gone)!;
      expect(run(gone / slide.speed).head).toBeCloseTo(gone, 3);
    }
  });

  it("that a wall lets go nowhere stays where it is", () => {
    const x = WALL.x - RULES.radius,
      charge = startCharge({} as never, slide, x, 400, 0);
    expect(charge.legs.length).toBeGreaterThan(0);
    const { head } = chargeRun(charge, slide, () => ({ x, y: 400 }))(0.1);
    expect(alongLegs(charge.legs, head)!.x).toBeCloseTo(x);
  });
});

describe("stretches of a way", () => {
  const legs = [
    { from: { x: 0, y: 0 }, angle: 0, length: 100 },
    { from: { x: 100, y: 0 }, angle: Math.PI / 2, length: 100 },
  ];
  it("turn over a corner bit by bit", () => {
    let before = headingAt(legs, 0, 36);
    expect(before).toBe(0);
    for (let gone = 1; gone <= 200; gone++) {
      const now = headingAt(legs, gone, 36);
      expect(Math.abs(now - before)).toBeLessThan(0.06);
      before = now;
    }
    expect(before).toBeCloseTo(Math.PI / 2);
  });
  it("say how far along them the nearest spot is", () => {
    expect(nearestAlong(legs, { x: 40, y: -7 })).toEqual({ along: 40, off: 7 });
    expect(nearestAlong(legs, { x: 103, y: 60 }).along).toBeCloseTo(160);
    expect(nearestAlong(legs, { x: -20, y: 0 }).along).toBe(-20);
    expect(nearestAlong(legs, { x: 100, y: 130 }).along).toBeCloseTo(230);
  });
  it("say where they first come near a spot", () => {
    expect(comesWithin(legs, { x: 100, y: 80 }, 30)).toBeCloseTo(150);
    expect(comesWithin(legs, { x: 0, y: 10 }, 30)).toBe(0);
    expect(comesWithin(legs, { x: 300, y: 0 }, 30)).toBe(Infinity);
  });
});
