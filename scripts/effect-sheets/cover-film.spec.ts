/**
 * Moves cast round a block, filmed frame by frame on a phone's whole screen
 * (README.md, "Cover"): MOVES=<court:champion:move:way:seconds,…>. Writes
 * OUT/<court>-<champion>-<move>-<way>/0000.png on.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ArenaId, CharacterId } from "@arena/shared";
import { castRound } from "./cover-cast";
import type { Way } from "./cover-spots";
import { FPS, openMatch, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "cover-film");
/** How long a move is filmed when its entry doesn't say (s). */
const SECONDS = 2;

for (const entry of (process.env.MOVES ?? "").split(",").filter(Boolean)) {
  const [court, who, move, way, seconds] = entry.split(":"),
    folder = join(OUT, [court, who, move, way].join("-"));
  test(`film: ${entry}`, async ({ browser }) => {
    mkdirSync(folder, { recursive: true });
    const page = await openMatch(browser);
    await castRound(page, {
      court: court as ArenaId,
      who: who as CharacterId,
      slot: move === "basic" ? move : Number(move),
      way: way as Way,
    });
    for (let f = 0; f < (Number(seconds) || SECONDS) * FPS; f++) {
      await step(page);
      await page.screenshot({
        path: join(folder, `${String(f).padStart(4, "0")}.png`),
      });
    }
    await page.context().close();
  });
}
