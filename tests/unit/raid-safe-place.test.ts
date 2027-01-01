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
  type Snapshot,
} from "@arena/shared";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import {
  ASCENDANT_SNOOZAKU,
  EMBERWING,
  STORM_TWINS,
  type RaidBossId,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import {
  ISLAND_RADII,
  lagoonName,
  lagoonPieces,
} from "../../apps/client/src/raid-lagoon-pieces";
import { ringPieces } from "../../apps/client/src/raid-ring-pieces";
import { drawPolarity } from "../../apps/client/src/boss-skills/storm-twins/polarity";
import {
  ascendantLumiwickCue,
  drawAscendantLumiwickWarning,
} from "../../apps/client/src/ascendant-lumiwick-art";
import {
  SAFE_RING,
  standsIn,
  standsInRing,
} from "../../packages/shared/src/raid-safe-place";
import { type Flat, pictured } from "./boss-skills-stage";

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
});

/**
 * Four rings are drawn a little outside of the place's own circle. What is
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

  const gale = (a: any, brazier?: number) => {
    const [b] = a.raid.braziers;
    return {
      id: 1,
      kind: "snuff-gale",
      brazier,
      ...{ x: b.x - 300, y: b.y, tx: b.x + 300, ty: b.y },
      ...{ radius: 200, at: a.time },
    };
  };
  it.each(sides)(
    "Snuffing Gale's ring round the flame it blows at, %s",
    (side) =>
      expectEdge(side, (at) => {
        const a = raid("emberwing", { ascendant: true, phase: 2 });
        const [b] = a.raid.braziers,
          [p] = a.heroes(),
          w = gale(a, 0);
        b.litUntil = a.time + 20;
        a.raid.warnings = [w];
        Object.assign(
          p,
          at({ ...b, radius: EMBERWING.brazierRadius + SAFE_RING.heldFlame }),
        );
        a.resolveWarning(w, a.boss());
        const held = b.litUntil > a.time;
        // Whoever holds the flame is sheltered there too.
        expect(hurt(p) === 0).toBe(held);
        return held;
      }),
  );
  it.each(sides)(
    "a ring it does not blow at shelters to its own edge, %s",
    (side) =>
      expectEdge(side, (at) => {
        const a = raid("emberwing", { ascendant: true, phase: 2 });
        const [b] = a.raid.braziers,
          [p] = a.heroes(),
          w = gale(a);
        a.raid.warnings = [w];
        Object.assign(p, at({ ...b, radius: EMBERWING.brazierRadius }));
        a.resolveWarning(w, a.boss());
        return hurt(p) === 0;
      }),
  );
  it.each(sides)("Bound Wicks' gold ring, %s", (side) =>
    expectEdge(side, (at) => {
      const a = raid("emberwing", { ascendant: true, phase: 2, size: 2 });
      const [b, c] = a.raid.braziers,
        [p, q] = a.heroes();
      const w = {
        ...{ id: 1, kind: "bound-wicks", x: 800, y: 400, tx: 800, ty: 400 },
        ...{ radius: 100, at: a.time + 9, startedAt: a.time },
        braziers: [0, 1],
      };
      Object.assign(q, { x: c.x, y: c.y });
      const spot = at({
        ...b,
        radius: EMBERWING.brazierRadius + SAFE_RING.boundWick,
      });
      for (let i = 0; i < 6; i++) {
        a.raid.warnings = [w];
        Object.assign(p, spot, { vx: 0, vy: 0 });
        a.tick(DT);
        a.nextAttack = Infinity;
      }
      return a.raid.braziers[0].progress > 0;
    }),
  );
  it.each(sides)("the Storm Twins' pad, to the lip of its bezel, %s", (side) =>
    expectEdge(side, (at) => {
      const a = raid("storm-twins");
      const [p] = a.heroes();
      a.startAttack("polarity", p);
      Object.assign(
        p,
        at({
          ...a.raid.polarityPad,
          radius: STORM_TWINS.polarity.padRadius + SAFE_RING.polarityPad,
        }),
      );
      a.polarity();
      return !!a.raid.polarities[0].cancelled;
    }),
  );

  it("the app's Lumiwick callout says so where the server does", () => {
    const at = { x: 800, y: 450 },
      brazier = { ...at, litUntil: 0, progress: 0 };
    const cue = (w: object, dx: number) => {
      const state = {
        time: 1,
        players: [{ id: "p1", hp: 100, x: at.x + dx, y: at.y - 21 }],
        raid: {
          ...{ boss: "emberwing", variant: "ascendant" },
          ...{ braziers: [brazier], warnings: [w] },
        },
      } as unknown as Snapshot;
      return ascendantLumiwickCue(state, "p1", w as RaidWarning);
    };
    const edge = EMBERWING.brazierRadius,
      gale = { kind: "snuff-gale", brazier: 0, at: 3 },
      wick = { kind: "bound-wicks", braziers: [0], at: 2 };
    for (const [w, reach] of [
      [gale, SAFE_RING.heldFlame],
      [wick, SAFE_RING.boundWick],
    ] as const) {
      const inside = cue(w, edge + reach - 1);
      expect(inside).toBe(cue(w, 0));
      expect(inside).not.toBe(cue(w, edge + reach + 1));
    }
  });
  it.each([
    ["Snuffing Gale", "snuff-gale", SAFE_RING.heldFlame],
    ["Bound Wicks", "bound-wicks", SAFE_RING.boundWick],
  ])(
    "no line of %s round a brazier runs outside its ring, its countdown inside the lighting arc",
    (_name, kind, reach) => {
      const R = EMBERWING.brazierRadius,
        at = { x: 800, y: 450 },
        /** The Backdraft's own circle: it hurts, so it is no safe ring. */
        backdraft = 200,
        /** The dark line under a gold one is its outline, not the ring. */
        outline = 0x140806,
        rounds: { edge: number; countdown: boolean }[] = [];
      let pen = { width: 0, color: 0 };
      const round = (x: number, y: number, r: number, from?: number) => {
        if (x === at.x && y === at.y && r < backdraft && pen.color !== outline)
          rounds.push({
            edge: r + pen.width / 2,
            countdown: from === -Math.PI / 2,
          });
      };
      const marks = {
        lineStyle: (width: number, color: number) =>
          void (pen = { width, color }),
        strokeCircle: round,
        arc: round,
      } as Record<string, (...at: never[]) => void>;
      const g: object = new Proxy(marks, {
        get:
          (own, name) =>
          (...args: never[]) => (own[String(name)]?.(...args), g),
      });
      const w = {
        ...{ kind, x: 800, y: 200, tx: 800, ty: 700, startedAt: 0, at: 3 },
        ...{ radius: kind === "bound-wicks" ? backdraft : 58 },
        ...{ brazier: 0, braziers: [0] },
      } as unknown as RaidWarning;
      const state = {
        time: 1,
        players: [{ id: "p1", hp: 100, ...at }],
        raid: {
          ...{ boss: "emberwing", variant: "ascendant" },
          braziers: [{ ...at, litUntil: 0, progress: 0 }],
          warnings: [w],
        },
      } as unknown as Snapshot;
      drawAscendantLumiwickWarning(g as never, state, w);
      expect(Math.max(...rounds.map((r) => r.edge))).toBe(R + reach);
      const clocks = rounds.filter((r) => r.countdown);
      expect(clocks).toHaveLength(1);
      // The arc of a brazier being lit is drawn on R, 9 px wide with its seat.
      expect(clocks[0].edge).toBeLessThan(R - 4.5);
    },
  );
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
  it("the copper lip of the Spire's polarity pad ends where the pad stops holding", () => {
    const plate = ringPieces().find((p) => p.name === "padPlate")!;
    let lip = 0;
    const pen = new Proxy({} as Record<string, unknown>, {
      get: (own, name) =>
        name === "arc"
          ? // The plate's own circles; its soft shadow is drawn round another origin.
            (x: number, _y: number, r: number) =>
              x === plate.ax && (lip = Math.max(lip, r))
          : String(name).startsWith("create")
            ? () => ({ addColorStop() {} })
            : (own[String(name)] ?? (() => {})),
      set: (own, name, value) => ((own[String(name)] = value), true),
    });
    plate.draw(pen as unknown as CanvasRenderingContext2D, 1);
    expect(lip).toBe(STORM_TWINS.polarity.padRadius + SAFE_RING.polarityPad);
  });
  it("the line round the Storm Twins' dock ends where it stops holding", () => {
    const flat: Flat = { circles: [], boxes: [], pens: [] },
      pad = { x: 500, y: 450, sign: 1, until: 12 };
    pictured(
      false,
      { boss: "storm-twins", flat, raid: { polarityPad: pad } },
      (stage) => drawPolarity(stage, []),
    );
    expect(flat.pens!.map((p) => p.r + p.width / 2)).toEqual([
      STORM_TWINS.polarity.padRadius + SAFE_RING.polarityPad,
    ]);
  });
});
