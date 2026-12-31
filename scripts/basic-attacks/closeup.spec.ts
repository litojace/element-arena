/**
 * One Cinder Snap close up, a picture every 1/30 s from the cast:
 * OUT/close-<drawing>-<level>-<court>/0000.png and on, cut round Cindrake.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  cast,
  castSeats,
  clearLane,
  onPage,
  openMatch,
  seat,
  step,
} from "../effect-sheets/stage";
import { COURTS } from "./bot-fight";
import { drawCinderSnapAs } from "./drawing";

const OUT = resolve(process.env.OUT ?? "basic-attacks"),
  DRAWING = process.env.DRAWING ?? "today",
  LEVEL =
    process.env.MOTION === "reduced"
      ? "reduced"
      : (process.env.GRAPHICS ?? "high"),
  FRAMES = Number(process.env.FRAMES) || 9,
  /** How far round Cindrake the picture goes (page px). */
  ROUND = 135;

for (const court of process.env.COURTS?.split(",") ?? COURTS)
  test(`Cinder Snap close up, ${court}`, async ({ browser }) => {
    const page = await openMatch(browser, undefined, (page) =>
      drawCinderSnapAs(page, DRAWING),
    );
    await seat(page, castSeats("cindrake", 120), {
      court,
      at: clearLane(court, 120),
    });
    const at = await onPage(page, "me"),
      dir = join(OUT, `close-${DRAWING}-${LEVEL}-${court}`);
    mkdirSync(dir, { recursive: true });
    await cast(page, "basic");
    for (let i = 0; i < FRAMES; i++) {
      await step(page);
      await page.evaluate(() => ((window as any).__casting = {}));
      writeFileSync(
        join(dir, `${String(i).padStart(4, "0")}.png`),
        await page.screenshot({
          animations: "allow",
          clip: {
            x: Math.max(0, at.x - ROUND * 0.7),
            y: Math.max(0, at.y - ROUND),
            width: ROUND * 2,
            height: ROUND * 2,
          },
        }),
      );
    }
    await page.context().close();
  });
