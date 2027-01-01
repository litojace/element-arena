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
import { type RaidBossId } from "../../packages/shared/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import {
  ISLAND_RADII,
  lagoonName,
  lagoonPieces,
} from "../../apps/client/src/raid-lagoon-pieces";
import {
  SAFE_RING,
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
});

/**
 * A ring may be drawn a little outside of the place's own circle. What is
 * drawn as safe is safe: from the top and the side to the line's outer edge at
 * the feet, and from below by the middle, as far as the line again.
 */
describe("a ring drawn round a safe place holds as far as its line", () => {
  const { fighterFeet } = WORLD_ART;
  /** A raider `inside` px within the edge at `side` of a ring. */
  const SIDES: Record<
    string,
    (ring: Ring, inside: number) => { x: number; y: number }
  > = {
    top: ({ x, y, radius }, inside) => ({
      x,
      y: y - radius + inside - fighterFeet,
    }),
    side: ({ x, y, radius }, inside) => ({
      x: x + radius - inside,
      y: y - fighterFeet,
    }),
    bottom: ({ x, y, radius }, inside) => ({ x, y: y + radius - inside }),
  };
  /** Holds just inside of the ring, and not just outside. */
  const expectEdge = (
    side: string,
    holds: (at: (ring: Ring) => { x: number; y: number }) => boolean,
  ) =>
    expect(
      [1, -1].map((inside) => holds((ring) => SIDES[side](ring, inside))),
    ).toEqual([true, false]);
  const sides = Object.keys(SIDES);

  it.each(sides)("Tidelotl's gold ring in High Tide, %s", (side) =>
    expectEdge(side, (at) => {
      const a = raid("tidewyrm", { phase: 2 });
      const [island] = a.raid.islands,
        [p] = a.heroes();
      const ring = { ...island, radius: island.radius + SAFE_RING.highTide };
      Object.assign(p, at(ring));
      // Out of High Tide no ring is drawn, and the island is its own size.
      expect(a.onIsland(p)).toBe(false);
      a.raid.floodUntil = a.time + 1;
      a.stepFlood(DT, a.boss());
      return hurt(p) === 0;
    }),
  );
  it("a full island still pushes the third raider clear of its ring", () => {
    for (const from of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const a = raid("tidewyrm", { phase: 2, size: 3 });
      const [island] = a.raid.islands,
        way = (from * Math.PI) / 4;
      for (const [i, p] of a.heroes().entries()) {
        const far = i === 2 ? 30 : 4 * i;
        Object.assign(p, {
          x: island.x + Math.cos(way) * far,
          y: island.y + Math.sin(way) * far,
        });
        a.time += 1;
        a.trackIslands();
      }
      a.raid.floodUntil = a.time + 1;
      a.stepFlood(DT, a.boss());
      expect(a.heroes().map((p: Fighter) => a.onIsland(p))).toEqual([
        true,
        true,
        false,
      ]);
    }
  });

  it("the gold ring in High Tide ends where the island stops holding", () => {
    const widest = (R: number) => {
      const piece = lagoonPieces(R).find((p) => p.name === lagoonName.gold(R))!;
      let edge = 0,
        r = 0;
      const pen = {
        lineWidth: 0,
        strokeStyle: "",
        beginPath() {},
        arc(_x: number, _y: number, radius: number) {
          r = radius;
        },
        stroke() {
          // The dark under-line is the gold line's outline, not the ring.
          if (this.strokeStyle.startsWith("#"))
            edge = Math.max(edge, r + this.lineWidth / 2);
        },
      };
      piece.draw(pen as unknown as CanvasRenderingContext2D, 1);
      return edge;
    };
    for (const R of ISLAND_RADII)
      expect(widest(R)).toBe(R + SAFE_RING.highTide);
  });
});
