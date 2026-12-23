/**
 * Places that keep a raider safe count its middle or its feet
 * (raid-safe-place.ts): the feet are what a player sees standing there. One
 * test a boss that has such a place, each with a raider that comes in from
 * above: feet a little inside of the edge, the middle still outside.
 */
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  blankInput,
  type CharacterId,
  type Fighter,
} from "@arena/shared";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import {
  ASCENDANT_SNOOZAKU,
  EMBERWING,
  STORM_TWINS,
  type RaidBossId,
} from "../../packages/shared/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import {
  standsIn,
  standsInRing,
} from "../../packages/shared/src/raid-safe-place";

type Ring = { x: number; y: number; radius: number };
const DT = 1 / 30;
/** A raid under way, with nothing coming but what the test asks for. */
const raid = (
  boss: RaidBossId,
  { ascendant = false, size = 1, phase = 1 } = {},
) => {
  const a = createRaidArena("SAFE", boss, {
    variant: ascendant ? "ascendant" : undefined,
  }) as any;
  // No Voltkit: polarity and chains treat it differently.
  const team: CharacterId[] = ["terradon", "cindrake", "lumoth"];
  for (let i = 0; i < size; i++) a.add("p" + i, "P" + i, team[i]);
  a.configure(3);
  a.start();
  a.phase = "playing";
  a.deadline = a.time + 600;
  a.raid.phase = phase;
  // A rolled trait can change a place's size or when it works.
  a.raid.trait = "none";
  a.started = true;
  a.nextAttack = Infinity;
  a.heroes().forEach((p: Fighter) => (p.lastInput = blankInput()));
  return a;
};
/** Puts a raider's feet `inside` px within a ring's upper edge. */
const feetInsideTop = (p: Fighter, ring: Ring, inside: number) =>
  Object.assign(p, {
    x: ring.x,
    y: ring.y - ring.radius + inside - WORLD_ART.fighterFeet,
    vx: 0,
    vy: 0,
  });
const hurt = (p: Fighter) => CHARACTERS[p.character].health - p.hp;
/** What a raider loses with its feet just inside of the edge, and just out. */
const lost = (scene: () => { p: Fighter; ring: Ring; strike: () => void }) =>
  [4, -4].map((inside) => {
    const { p, ring, strike } = scene();
    feetInsideTop(p, ring, inside);
    strike();
    return hurt(p);
  });
const expectSafeByFeet = (scene: Parameters<typeof lost>[0]) => {
  const [inside, outside] = lost(scene);
  expect(inside).toBe(0);
  expect(outside).toBeGreaterThan(0);
};

describe("a place that keeps a raider safe", () => {
  const ring = { x: 100, y: 100 };
  it("holds a raider by its middle or its feet, and by nothing else", () => {
    const at = (x: number, y: number) => standsInRing({ x, y }, ring, 50);
    expect(at(100, 100)).toBe(true);
    // From above the feet are in first; from below the middle is, as before.
    expect(at(100, 50 - WORLD_ART.fighterFeet)).toBe(true);
    expect(at(100, 49 - WORLD_ART.fighterFeet)).toBe(false);
    expect(at(100, 150)).toBe(true);
    expect(at(100, 151)).toBe(false);
    expect(at(151, 100)).toBe(false);
  });
  it("only ever adds to where the middle alone is safe", () => {
    const inside = (x: number, y: number) => Math.hypot(x, y) <= 40;
    for (let x = -60; x <= 60; x += 5)
      for (let y = -90; y <= 60; y += 5)
        if (inside(x, y)) expect(standsIn({ x, y }, inside)).toBe(true);
  });

  it("Tidelotl: an island in High Tide", () =>
    expectSafeByFeet(() => {
      const a = raid("tidewyrm", { phase: 2 });
      const [island] = a.raid.islands;
      return {
        p: a.heroes()[0],
        ring: island,
        strike: () => {
          a.raid.floodUntil = a.time + 1;
          a.stepFlood(DT, a.boss());
        },
      };
    }));
  // The app counts a full island's raiders by their middles, so one who stands
  // there by its feet alone may take a free slot, never somebody else's.
  for (const [name, order] of [
    ["last", ["first", "second", "feet"]],
    ["before the others", ["feet", "first", "second"]],
  ] as const)
    it(`Tidelotl: a full island turns away the one there by its feet, who came ${name}`, () => {
      const a = raid("tidewyrm", { phase: 2, size: 3 });
      const [island] = a.raid.islands,
        [first, second, feet] = a.heroes(),
        raiders = { first, second, feet };
      feetInsideTop(feet, island, 4);
      const top = feet.y;
      for (const p of a.heroes()) Object.assign(p, { x: 60, y: 60 });
      const arrive = {
        first: island.y - 10,
        second: island.y + 10,
        feet: top,
      };
      for (const who of order) {
        Object.assign(raiders[who], { x: island.x, y: arrive[who] });
        a.time += 1;
        a.trackIslands();
      }
      a.raid.floodUntil = a.time + 1;
      a.stepFlood(DT, a.boss());
      expect([first, second, feet].map((p) => a.onIsland(p))).toEqual([
        true,
        true,
        false,
      ]);
      expect([hurt(first), hurt(second)]).toEqual([0, 0]);
      expect(hurt(feet)).toBeGreaterThan(0);
    });
  it("Tidelotl: an island with a slot left holds one by its feet", () => {
    const a = raid("tidewyrm", { phase: 2, size: 3 });
    const [island] = a.raid.islands,
      [first, away, feet] = a.heroes();
    Object.assign(away, { x: 60, y: 60 });
    Object.assign(first, { x: island.x, y: island.y });
    feetInsideTop(feet, island, 4);
    a.trackIslands();
    a.raid.floodUntil = a.time + 1;
    a.stepFlood(DT, a.boss());
    expect([hurt(first), hurt(feet)]).toEqual([0, 0]);
  });

  it("Inkpurr: a pool of moonlight at Nightfall", () =>
    expectSafeByFeet(() => {
      const a = raid("gloomshade", { ascendant: true });
      a.raid.lanterns.forEach((l: { lit: boolean }) => (l.lit = false));
      const pool = { x: 800, y: 500, radius: 110 };
      return {
        p: a.heroes()[0],
        ring: pool,
        strike: () =>
          a.resolveWarning(
            { kind: "nightfall", x: 800, y: 450, pools: [pool] },
            a.boss(),
          ),
      };
    }));
  it("Inkpurr: a lantern's light cleanses a curse", () => {
    const a = raid("gloomshade");
    const [lantern] = a.raid.lanterns,
      [p] = a.heroes();
    lantern.lit = true;
    // How far down from a lantern its light still reaches, by the rule itself.
    let radius = 0;
    while (a.lit(lantern.x, lantern.y - radius - 1)) radius++;
    feetInsideTop(p, { ...lantern, radius }, 4);
    expect(a.lit(p.x, p.y)).toBe(false);
    expect(a.inLight(p)).toBe(true);
    feetInsideTop(p, { ...lantern, radius }, -4);
    expect(a.inLight(p)).toBe(false);
  });

  it("Snoozaku: the Quiet Zone of Thunder Snore", () =>
    expectSafeByFeet(() => {
      const a = raid("somnara");
      const zone = { x: 800, y: 500, radius: 120 };
      return {
        p: a.heroes()[0],
        ring: zone,
        strike: () => {
          a.raid.quietZone = {
            ...zone,
            startedAt: a.time,
            until: a.time + 0.5,
          };
          a.worldStep(DT, a.boss());
        },
      };
    }));
  it("Snoozaku: the pad that stays awake in the Dream Tide", () =>
    expectSafeByFeet(() => {
      const a = raid("somnara", { ascendant: true });
      const [p] = a.heroes();
      a.startAttack("dream-tide", p);
      const w = a.raid.warnings.find(
        (w: { kind: string }) => w.kind === "dream-tide",
      );
      const pad = ASCENDANT_SNOOZAKU.pads.find(
        (q) => q.rune === a.tideRunes.get(w.id),
      )!;
      return {
        p,
        ring: { ...pad, radius: w.radius },
        strike: () => a.resolveWarning(w, a.boss()),
      };
    }));

  for (const ascendant of [false, true])
    it(`${ascendant ? "Ascendant " : ""}Lumiwick: a brazier's ring lights it`, () => {
      const lit = [4, -4].map((inside) => {
        const a = raid("emberwing", { ascendant, phase: 2 });
        const [b] = a.raid.braziers,
          ring = { ...b, radius: EMBERWING.brazierRadius };
        for (let i = 0; i < 6; i++) {
          feetInsideTop(a.heroes()[0], ring, inside);
          a.tick(DT);
          a.nextAttack = Infinity;
        }
        if (ascendant) expect(a.inRing(a.heroes()[0], 0)).toBe(inside > 0);
        return a.raid.braziers[0].progress;
      });
      expect(lit[0]).toBeGreaterThan(0);
      expect(lit[1]).toBe(0);
    });

  it("Storm Twins: the pad that takes a charge away", () => {
    const cancelled = [4, -4].map((inside) => {
      const a = raid("storm-twins");
      const [p] = a.heroes();
      a.startAttack("polarity", p);
      feetInsideTop(
        p,
        { ...a.raid.polarityPad, radius: STORM_TWINS.polarity.padRadius },
        inside,
      );
      a.polarity();
      return !!a.raid.polarities[0].cancelled;
    });
    expect(cancelled).toEqual([true, false]);
  });
});
