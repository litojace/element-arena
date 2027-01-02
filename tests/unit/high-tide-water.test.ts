/**
 * High Tide's water is on the floor as soon as it hurts, whichever trait the
 * room rolled: a Spring Tide lasts longer, and its water once came in two
 * seconds after it began to hurt, over a floor that still looked dry.
 */
import { describe, expect, it, vi } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { TidewyrmArena } from "../../apps/server/src/raid-tidewyrm";
import { TIDEWYRM, type RaidTrait } from "../../packages/shared/src/raid";

const low = vi.hoisted(() => ({ on: false }));
const drawn = vi.hoisted(
  () => [] as { piece: string; a: number; layer: string }[],
);
vi.mock("../../apps/client/src/raid-map-atlas", async (original) => {
  const pool = (layer: string) => ({
    put: (piece: string, _x: number, _y: number, how?: { a?: number }) =>
      drawn.push({ piece, a: how?.a ?? 1, layer }),
  });
  return {
    ...(await original<object>()),
    madeAtlas: () => ({}),
    mapAtlas: () => ({}),
    raidMapLow: () => low.on,
    beginMapFrame: () => ({
      bed: pool("bed"),
      under: pool("under"),
      over: pool("over"),
    }),
  };
});
const { drawLagoon } = await import("../../apps/client/src/raid-tidewyrm-art");
const { FLOOD_BLUE } = await import("../../apps/client/src/raid-lagoon-pieces");

/** The beach's sand, as its floor picture averages (raid-lagoon-floor.webp). */
const SAND = [195, 162, 110];
/** How that sand looks under the water's coats: its hue (degrees), saturation. */
function seaOnSand(coats: number[]) {
  const [r, g, b] = SAND.map((sand, i) =>
    coats.reduce(
      (under, a) => under + (FLOOD_BLUE.rgb[i] - under) * FLOOD_BLUE.cover * a,
      sand,
    ),
  );
  const most = Math.max(r, g, b),
    least = Math.min(r, g, b),
    light = (most + least) / 255;
  // Blue leads, green follows, red is least: the only order a sea has.
  expect(b).toBeGreaterThan(g);
  expect(g).toBeGreaterThan(r);
  return {
    hue: 240 - (60 * (g - r)) / (most - least),
    saturation: (most - least) / 255 / (1 - Math.abs(light - 1)),
  };
}

/** A High Tide just begun in a raid with this trait. */
function flooding(trait: RaidTrait) {
  const a = createRaidArena("TIDE", "tidewyrm") as TidewyrmArena;
  a.add("p", "Player", "voltkit");
  a.configure(1);
  a.start();
  a.phase = "playing";
  a.raid.trait = trait;
  Object.assign(a, { nextAttack: Infinity, started: true });
  a.raid.warnings.push({
    id: 9001,
    kind: "hightide",
    ...{ x: 800, y: 450, tx: 800, ty: 450, radius: 0, at: a.time },
  } as (typeof a.raid.warnings)[number]);
  a.tick(1 / 30);
  expect(a.raid.floodUntil).toBeGreaterThan(a.time);
  return a;
}
/** How strongly the water is painted now: its faintest coat. */
function water(a: TidewyrmArena) {
  drawn.length = 0;
  const g = { scene: {} } as Parameters<typeof drawLagoon>[0];
  drawLagoon(g, a.snapshot(), false);
  const coats = drawn.filter(({ piece }) => piece === "flood");
  expect(coats.length).toBeGreaterThan(0);
  return Math.min(...coats.map(({ a }) => a));
}

describe("High Tide's water", () => {
  for (const trait of ["murky", "rip-current", "spring-tide"] as const)
    it(`is all in within 0.7 s of the first hurt (${trait})`, () => {
      const a = flooding(trait);
      const lasts = a.raid.floodUntil! - a.time;
      expect(water(a)).toBeGreaterThanOrEqual(0);
      expect(water(a)).toBeLessThan(0.2);
      for (let t = 0; t < 0.7; t += 1 / 30) a.tick(1 / 30);
      const early = water(a);
      // Its own full strength, which is the art's to choose: the most it
      // reaches before it drains.
      let full = early;
      while (a.raid.floodUntil! - a.time > 0.1) {
        a.tick(1 / 30);
        full = Math.max(full, water(a));
      }
      expect(full).toBeGreaterThan(0);
      expect(early).toBeGreaterThanOrEqual(0.8 * full);
      expect(lasts).toBeCloseTo(
        trait === "spring-tide"
          ? TIDEWYRM.highTide.springSeconds
          : TIDEWYRM.highTide.seconds,
        1,
      );
    });

  it("is blue over the sand, as deep a blue as it was over the stone", () => {
    const a = flooding("murky");
    for (let t = 0; t < 1.5; t += 1 / 30) a.tick(1 / 30);
    water(a);
    const sea = seaOnSand(
      drawn.flatMap(({ piece, a }) => (piece === "flood" ? [a] : [])),
    );
    expect(sea.hue).toBeGreaterThan(185);
    expect(sea.hue).toBeLessThan(195);
    expect(sea.saturation).toBeGreaterThan(0.45);
  });

  it("lies under all a skill lays on the floor, so its foam and a whirlpool are seen on it", () => {
    water(flooding("murky"));
    for (const { piece, layer } of drawn)
      if (piece === "flood") expect(layer).toBe("bed");
  });

  it("is seen coming: the floor is wet all through the warning, on Low too, and never dries as it lands", () => {
    low.on = true;
    const a = flooding("murky"),
      { delay } = TIDEWYRM.highTide,
      landed = a.snapshot(),
      warned = structuredClone(landed);
    warned.raid!.floodUntil = 0;
    warned.raid!.warnings = [
      {
        ...{ id: 9002, kind: "hightide", x: 800, y: 450, tx: 800, ty: 450 },
        ...{ radius: 0, startedAt: landed.time, at: landed.time + delay },
      },
    ];
    const wettest = (state: typeof landed) => {
      drawn.length = 0;
      drawLagoon(
        { scene: {} } as Parameters<typeof drawLagoon>[0],
        state,
        false,
      );
      return Math.max(
        0,
        ...drawn.flatMap(({ piece, a }) => (piece === "flood" ? [a] : [])),
      );
    };
    const through = [0, 0.33, 0.66, 1].map((u) => {
      warned.time = landed.time + u * delay;
      return wettest(warned);
    });
    expect(through[0]).toBe(0);
    expect(through[1]).toBeGreaterThan(0.5);
    expect(through[2]).toBeGreaterThan(through[1]);
    expect(through[3]).toBeGreaterThan(through[2]);
    expect(wettest(landed)).toBeGreaterThanOrEqual(through[3]);
    low.on = false;
  });
});
