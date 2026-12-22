/**
 * Every ultimate in a match (README.md): the whole screen every 0.2 s from
 * the cast, for sheet.py to pick its moments from.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  castUltimate,
  clearLane,
  FPS,
  openMatch,
  seat,
  step,
  targetDx,
} from "./stage";

const OUT = resolve(process.env.OUT ?? "effect-sheets");
const COURT = process.env.COURT ?? "tide-pools";
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
/** A collection's skin on every caster, for what it adds to an ultimate. */
const SKIN = process.env.SKIN ?? "";
const EVERY = 0.2;
const FILMED = Number(process.env.FILM_SECONDS) || 3.8;

for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  test(`ultimate: ${id}`, async ({ browser }) => {
    const page = await openMatch(browser);
    const dx = targetDx(id);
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
      { court: COURT, at: clearLane(COURT, dx) },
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
