/**
 * Every ultimate in a match (README.md): the whole screen every 0.2 s from
 * the cast, for sheet.py to pick its moments from.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { castUltimate, FPS, openMatch, seat, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "effect-sheets");
/** Where nothing solid stands within about 150 units of the two (measured
 * from each court's obstacles): a planter in the lane hides the caster and
 * stops a throw. */
const CLEAR_LANES: Record<string, [number, number]> = {
  "tide-pools": [280, 320],
  "ember-forge": [270, 440],
};
const COURT = process.env.COURT ?? "tide-pools";
const CLEAR_LANE = CLEAR_LANES[COURT];
if (!CLEAR_LANE)
  throw new Error(
    `ultimates.spec: no clear lane known on "${COURT}" (known: ${Object.keys(CLEAR_LANES).join(", ")})`,
  );
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
/** A collection's skin on every caster, for what it adds to an ultimate. */
const SKIN = process.env.SKIN ?? "";
const EVERY = 0.2;
const FILMED = Number(process.env.FILM_SECONDS) || 3.8;
/** How far the target stands, by how the ultimate reaches (world units). */
const NEAR: Partial<Record<CharacterId, number>> = {
  auralynx: 120,
  coilemur: 180,
  shadopus: 130,
  pangrove: 130,
  terradon: 170,
};

for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  test(`ultimate: ${id}`, async ({ browser }) => {
    const page = await openMatch(browser);
    const dx = NEAR[id] ?? 215;
    await seat(
      page,
      [
        {
          id: "me",
          champion: id,
          dx: 0,
          dy: 0,
          skin: SKIN ? `${id}-${SKIN}` : undefined,
        },
        {
          id: "Target",
          champion: id === "voltkit" ? "cindrake" : "voltkit",
          dx,
          dy: 0,
          // Sunlink heals an ally.
          team: id === "sunbara" ? 0 : 1,
        },
      ],
      { court: COURT, at: CLEAR_LANE },
    );
    await castUltimate(page);
    mkdirSync(OUT, { recursive: true });
    for (let k = 1; k * EVERY <= FILMED + 1e-6; k++) {
      await step(page, Math.round(EVERY * FPS));
      await page.screenshot({
        path: join(OUT, `ultimate__${id}__${(k * EVERY).toFixed(2)}.png`),
        animations: "allow",
      });
    }
    await page.context().close();
  });
}
