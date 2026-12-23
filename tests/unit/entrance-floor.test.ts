import { describe, expect, it, vi } from "vitest";
import { playCollectionEntrance } from "../../apps/client/src/skins/collection-fx";
import { rigEntrance } from "../../apps/client/src/skins/rig-piece-fx";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { WORLD_ART } from "../../packages/shared/src/world-art";

vi.mock("phaser", () => ({ default: {} }));

/**
 * An entrance's floor rings (its shockwaves) lie on the ground under the
 * fighter, behind it (LEAD review, 17 Dec 2026). They used to lie at the
 * effect's origin, the feet line's, `fighterFeet` above the ground: a ring
 * at waist or knee height over the body, in every Epic-and-up entrance's
 * rarity flourish and in several entrances' own bursts. The owner had
 * turned down rings over bodies twice.
 *
 * A shock up in the air (a gift box's pop, a firework's burst) is not a
 * floor ring and is left where it is.
 */
const entrances = [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, v]) => v.slot === "entrance")
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
  ]),
];

function burst(id: string, y: number, sc: number) {
  const ps: FxParticle[] = [];
  const emit = (p: FxParticle) => ps.push(p);
  if (!playCollectionEntrance(emit, id, 0, y, sc)) rigEntrance(emit, id, 0, y);
  return ps;
}

describe("entrance floor rings", () => {
  it("lie on the ground point, behind the fighter", () => {
    let floors = 0;
    for (const id of entrances)
      for (const [y, sc] of [
        [0, 1],
        [300, 1.6],
      ]) {
        const ground = y + WORLD_ART.fighterFeet * sc;
        for (const p of burst(id, y, sc)) {
          if (p.shape !== "shock") continue;
          // Above the feet line's origin: a pop in the air (a firework's,
          // a gift box's), not a floor ring.
          if (p.y < y - 5 * sc) continue;
          floors++;
          expect(p.y, `${id}: a floor ring`).toBeCloseTo(ground, 6);
          expect(p.behind, `${id}: a floor ring behind the fighter`).toBe(true);
        }
      }
    // The test looked at something. How many is no rule: an entrance drawn
    // whole (Rainbow, the signature ones) has no shared ring.
    expect(floors).toBeGreaterThan(0);
  });
});
