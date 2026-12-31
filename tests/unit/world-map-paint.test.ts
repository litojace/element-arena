/**
 * The story's painted world (docs/story-world-map.md): its pictures match
 * the scripts that paint them, every land has its veil and its pin, and
 * what a player sees of a land follows how far they are.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  NOTE,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/world-map-paint/inputs.mjs";
import {
  regionSpot,
  veiledLands,
  type LandState,
} from "../../apps/client/src/story/world/world-painting";
import { BANKS } from "../../apps/client/src/story/world/flight-path";
import { WORLD_REGIONS } from "../../apps/client/src/story/world/world-regions";

const places = JSON.parse(readFileSync(`${PAINTED_DIR}world.json`, "utf8"));
const LANDS = WORLD_REGIONS.map((r) => r.order);

/** The world with these lands open, and these won. */
const lands = (open: number, won = 0): LandState[] =>
  LANDS.map((order) => ({ order, open: order <= open, won: order <= won }));

describe("the story's painted world", () => {
  it("is painted by the scripts as they are now", () => {
    // Changed one? Render and paint again (docs/story-world-map.md), look
    // at it, then: node scripts/world-map-paint/inputs.mjs
    expect(JSON.parse(readFileSync(NOTE, "utf8")).hash).toBe(inputsHash());
  });

  it("has every picture it names, light enough to load with the map", () => {
    const names = [
      "world",
      "world-large",
      "mist-drift",
      "smoke",
      "glint",
      ...BANKS.map((bank) => `flight-${bank.picture}`),
      ...Object.keys(places.veils).map((land) => `veil-${land}`),
      ...places.clouds.flatMap((_: unknown, i: number) => [
        `cloud-${i}`,
        `shadow-${i}`,
      ]),
    ];
    for (const name of names)
      expect(existsSync(`${PAINTED_DIR}${name}.webp`), name).toBe(true);
    expect(Object.keys(places.veils)).toHaveLength(LANDS.length);
    expect(statSync(`${PAINTED_DIR}world.webp`).size).toBeLessThan(700_000);
  });

  it("stands every pin inside the part the screen always shows", () => {
    for (const order of LANDS) {
      const [x, y] = regionSpot(order)
        .match(/[\d.]+/g)!
        .map(Number);
      expect(x, `region ${order}`).toBeGreaterThan(5);
      expect(x, `region ${order}`).toBeLessThan(95);
      expect(y, `region ${order}`).toBeGreaterThan(15);
      expect(y, `region ${order}`).toBeLessThan(95);
    }
  });

  it("lays mist over what is closed, and lifts it as lands open", () => {
    expect(veiledLands(lands(0))).toHaveLength(8);
    expect(veiledLands(lands(1))).not.toContain("vale");
    expect(veiledLands(lands(3))).toEqual([
      "heights",
      "promenade",
      "peaks",
      "coilworks",
      "hidden",
    ]);
  });

  it("keeps the eighth land under its mist until the story is won", () => {
    expect(veiledLands(lands(8, 7))).toEqual(["hidden"]);
    expect(veiledLands(lands(8, 8))).toEqual([]);
  });
});
