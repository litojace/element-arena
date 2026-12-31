/**
 * Every champion's basic attack once, in the same fight on the same spot, at
 * the same target (loudness-page.ts says what is counted). Writes
 * OUT/loudness-<drawing>.json; table.py makes the table.
 *
 * CHAMPIONS=<ids by commas>, COURTS=<ids by commas>, DRAWING=today|a|b (how
 * Cinder Snap is drawn), GRAPHICS, MOTION, MOVES=basic,0,1,2 (its skills too).
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  FPS,
  cast,
  clearLane,
  moveDistance,
  moveOf,
  openMatch,
  seat,
  step,
  type Slot,
} from "../effect-sheets/stage";
import { COURTS } from "./bot-fight";
import { drawCinderSnapAs } from "./drawing";
import { installLoudness, type Loud } from "./loudness-page";

const list = (name: string, all: string[]) =>
  process.env[name]?.split(",").filter(Boolean) ?? all;
const OUT = resolve(process.env.OUT ?? "basic-attacks"),
  DRAWING = process.env.DRAWING ?? "today",
  MOVES = list("MOVES", ["basic"]).map((m): Slot => (m === "basic" ? m : +m)),
  /** Pictures a tick of the arena, and how long one move is watched (s). */
  PARTS = 2,
  WATCHED = Number(process.env.WATCHED) || 1.1;

for (const court of list("COURTS", COURTS))
  test(`how loud on ${court}`, async ({ browser }) => {
    const page = await openMatch(browser, undefined, (page) =>
        drawCinderSnapAs(page, DRAWING),
      ),
      rows = [];
    for (const id of list(
      "CHAMPIONS",
      Object.keys(CHARACTERS),
    ) as CharacterId[])
      for (const slot of MOVES) {
        const dx = moveDistance(id, slot);
        await seat(
          page,
          [
            { id: "me", champion: id, dx: 0, dy: 0 },
            { id: "Target", champion: "mossloth", dx, dy: 0, team: 1 },
          ],
          { court, at: clearLane(court, dx) },
        );
        await page.evaluate(installLoudness);
        const look = () =>
            page.evaluate(() => (window as any).__loud() as Promise<Loud>),
          quiet = await look(),
          frames: Loud[] = [];
        await cast(page, slot);
        await step(page, Math.round(WATCHED * FPS), PARTS, async () => {
          // Pressed once: a held basic would go off again.
          await page.evaluate(() => ((window as any).__casting = {}));
          frames.push(await look());
        });
        const { name, cooldown } = moveOf(id, slot);
        rows.push({ id, slot, move: name, cooldown, quiet, frames });
        console.log(
          id,
          name,
          "quiet",
          quiet.all.toFixed(2),
          "peak",
          Math.max(...frames.map((f) => f.all)).toFixed(2),
        );
      }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(
      join(OUT, `loudness-${DRAWING}-${court}.json`),
      JSON.stringify({ court, ms: 1000 / FPS / PARTS, rows }),
    );
    await page.context().close();
  });
