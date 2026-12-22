import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  type Ability,
  type CharacterId,
  type Projectile,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { ChampionFx } from "../../apps/client/src/skill-fx/move";
import { mosslothFx } from "../../apps/client/src/skill-fx/mossloth";
import { pangroveFx } from "../../apps/client/src/skill-fx/pangrove";
import { swipeHalf } from "../../apps/client/src/skill-fx/pangrove/scale-swipe";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/**
 * Pangrove's and Mossloth's redrawn moves show the floor the server hits: no
 * more of it and no less, on every graphics level.
 */
const AT: Pt = { x: 640, y: 360 };
const FEET = 21;
const move = (id: CharacterId, ability: string): Ability =>
  [CHARACTERS[id].basic, ...CHARACTERS[id].skills].find(
    (a) => a.id === ability,
  )!;
const colorOf = (id: CharacterId) => CHARACTERS[id].color;
const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};
const shotAt =
  (...moments: number[]) =>
  (_ms: number, draw: (k: number) => void) =>
    moments.forEach((k) => draw(k));
/** How far each point is from the caster, along the floor `drop` below it. */
const fromCaster = (points: Pt[], drop: number) =>
  points.map((p) => Math.hypot(p.x - AT.x, (p.y - AT.y - drop) / SQ));

describe.each(Object.entries(LOOKS))("nature moves with %s", (_name, look) => {
  const stage = () => {
    const made = fakeScene({ held: true });
    Object.assign(fxFor(made.scene), look);
    return made;
  };
  const shot = (kit: ChampionFx, id: CharacterId, ability: string) => {
    const made = stage(),
      a = move(id, ability);
    kit[ability].projectile!(
      made.graphics(),
      {
        id: 3,
        owner: "me",
        ...AT,
        vx: a.speed,
        vy: 0,
        remaining: 200,
        ability: a,
        color: colorOf(id),
      } as unknown as Projectile,
      500,
    );
    return { ...made, a };
  };
  const zone = (ability: string, age: number) => {
    const made = stage(),
      a = move("mossloth", ability);
    mosslothFx[ability].zone!(
      made.graphics(),
      {
        id: 4,
        owner: "me",
        ...AT,
        radius: a.radius,
        until: 99,
        ability: a,
        color: colorOf("mossloth"),
      } as unknown as Zone,
      age / a.duration,
      800,
    );
    return { ...made, a };
  };

  it("cuts Scale Swipe's floor to the end of its reach, inside its arc", () => {
    const { scene, outlines } = stage(),
      a = move("pangrove", "scale-swipe");
    pangroveFx["scale-swipe"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      colorOf("pangrove"),
      shotAt(0.5),
    );
    // Two outlines a cut, then the plate that made it.
    const cuts = outlines.filter((o) => o.length >= 20).flat();
    const far = fromCaster(cuts, FEET - 8);
    expect(Math.max(...far)).toBeGreaterThan(a.range * 0.85);
    expect(Math.max(...far)).toBeLessThanOrEqual(a.range);
    for (const p of cuts)
      expect(
        Math.abs(Math.atan2((p.y - AT.y - FEET + 8) / SQ, p.x - AT.x)),
      ).toBeLessThanOrEqual(swipeHalf(a) + 0.03);
  });

  it("throws Tunnel's sods to the edge of its burst, and marks the edge", () => {
    const { scene, widths, outlines } = stage(),
      a = move("pangrove", "tunnel");
    pangroveFx.tunnel.impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("pangrove"),
      shotAt(0.45),
    );
    expect(widths).toContain(a.radius * 2);
    const far = Math.max(...fromCaster(outlines.flat(), 0));
    expect(far).toBeGreaterThan(a.radius * 0.9);
    expect(far).toBeLessThan(a.radius * 1.06);
  });

  it("licks as far as the tongue caught, and slurps it back from nothing", () => {
    const a = move("pangrove", "tongue-grapple"),
      tip = (reach: number, k: number) => {
        const { scene, outlines } = stage();
        pangroveFx["tongue-grapple"].beam!(
          scene,
          a,
          AT.x,
          AT.y,
          AT.x + reach,
          AT.y,
          colorOf("pangrove"),
          shotAt(k),
        );
        return Math.max(0, ...outlines.flat().map((p) => p.x - AT.x));
      };
    expect(tip(200, 0.6)).toBeGreaterThan(200);
    expect(tip(200, 0.6)).toBeLessThan(200 + a.radius * 1.5);
    expect(tip(a.range, 0.34)).toBeGreaterThan(a.range * 0.9);
    expect(tip(a.range, 0.8)).toBeLessThan(a.range * 0.3);
  });

  it.each([
    [pangroveFx, "pangrove", "scale-shrapnel"],
    [mosslothFx, "mossloth", "seed-spit"],
  ] as const)("keeps a shot about the size that hits", (kit, id, ability) => {
    const { outlines, a } = shot(kit, id, ability),
      far = Math.max(
        ...outlines.flat().map((p) => Math.hypot(p.x - AT.x, p.y - AT.y + 13)),
      );
    expect(far).toBeGreaterThanOrEqual(a.radius * 0.9);
    expect(far).toBeLessThan(a.radius * 1.7);
  });

  it("tells of a seedling what it always told: its trigger and its burst", () => {
    for (const age of [0.5, 2, 6]) {
      const { rings, a } = zone("seedling", age);
      expect(rings.map((r) => r.wide)).toEqual([
        (a.seed!.trigger + 24) * 2,
        a.radius * 2,
      ]);
      expect(rings[1].alpha).toBeCloseTo(0.12);
    }
  });

  it("shows how far a seedling's snap reaches", () => {
    const { scene, widths } = stage(),
      a = move("mossloth", "seedling");
    mosslothFx.seedling.impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("mossloth"),
      shotAt(0.2),
    );
    expect(widths).toContain(a.radius * 2);
  });

  it("lays Sloth Time's rim on its reach, and nothing solid inside it", () => {
    const { outlines, ellipses, a } = zone("sloth-time", 1.5),
      far = Math.max(...fromCaster(outlines[0], 0));
    expect(far).toBeGreaterThan(a.radius - 2);
    expect(far).toBeLessThan(a.radius + 3);
    // Its floor, then leaves' shades: nothing wider than a leaf after it.
    expect(ellipses[0][2]).toBeCloseTo(a.radius * 2);
    for (const e of ellipses.slice(1)) expect(e[2]).toBeLessThan(20);
  });

  it("opens Lazy Swap's leaves clear of whoever is inside", () => {
    const { scene, outlines } = stage(),
      a = move("mossloth", "lazy-swap");
    mosslothFx["lazy-swap"].impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("mossloth"),
      shotAt(0.5),
    );
    // The face is about 15 px over the middle, 12 either side.
    // The far leaves are behind them.
    for (const p of outlines.slice(4).flat())
      expect(
        Math.abs(p.x - AT.x) < 12 && p.y < AT.y + 4 && p.y > AT.y - 34,
      ).toBe(false);
  });
});
