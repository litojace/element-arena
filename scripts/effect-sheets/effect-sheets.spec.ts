/**
 * Stills of every entrance and victory in a match (README.md): each item at
 * five moments, cropped round its fighter, for sheet.py to lay out.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { FPS, onPage, openMatch, seat, startPhase, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "effect-sheets");
const COURT = process.env.COURT ?? "classic";
const CHAMPION = process.env.CHAMPION ?? "voltkit";
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
/** Seconds into the effect. */
const AT = process.env.AT?.split(",").map(Number);
const MOMENTS = {
  entrance: AT ?? [0.1, 0.3, 0.55, 0.9, 1.4],
  victory: AT ?? [0.2, 0.6, 1.0, 1.7, 2.5],
};
const PHASE = { entrance: "countdown", victory: "intermission" } as const;
/** The crop round the feet, in world units. */
const CROP = { left: 150, up: 215, width: 300, height: 285 };

type Item = { id: string; look?: Record<string, string>; skin?: string };
/** The pieces of a slot, then the Legendary and Mythical skins, whose
 * costumes bring a landing and a victory of their own. */
const items = (slot: string): Item[] =>
  [
    ...[...LOOK_ITEMS, ...RAID_REWARDS, ...REWARD_ITEMS]
      .filter((i) => i.slot === slot)
      .map((i) => ({ id: i.id, look: { [slot]: i.id } })),
    ...CHAMPION_SKINS.filter(
      (s) =>
        s.champion === CHAMPION &&
        (s.rarity === "legendary" || s.rarity === "mythical"),
    ).map((s) => ({ id: s.id, skin: s.id })),
  ].filter(({ id }) => !ONLY.length || ONLY.includes(id));

/** Where a match's three fighters stand from the first, who holds the camera:
 * their crops never meet. */
const SPOTS = [0, -330, 330];
const PER_MATCH = SPOTS.length;
for (const slot of ["entrance", "victory"] as const) {
  const all = items(slot);
  for (let n = 0; n < all.length; n += PER_MATCH) {
    const trio = all.slice(n, n + PER_MATCH);
    test(`${slot}: ${trio.map((p) => p.id).join(", ")}`, async ({
      browser,
    }) => {
      const page = await openMatch(browser);
      await seat(
        page,
        trio.map(({ look, skin }, i) => ({
          id: i ? `f${i}` : "me",
          champion: CHAMPION,
          dx: SPOTS[i],
          dy: 0,
          facing: "front",
          look,
          skin,
        })),
        { court: COURT, at: [800, 610] },
      );
      await startPhase(page, PHASE[slot]);
      let frame = 0;
      mkdirSync(OUT, { recursive: true });
      for (const at of MOMENTS[slot]) {
        const to = Math.round(at * FPS);
        await step(page, to - frame);
        frame = to;
        for (const [i, { id }] of trio.entries()) {
          const p = await onPage(page, i ? `f${i}` : "me");
          await page.screenshot({
            path: join(OUT, `${slot}__${id}__${at.toFixed(2)}.png`),
            animations: "allow",
            clip: {
              x: p.x - CROP.left * p.unit,
              y: p.y - CROP.up * p.unitY,
              width: CROP.width * p.unit,
              height: CROP.height * p.unitY,
            },
          });
        }
      }
      await page.context().close();
    });
  }
}
