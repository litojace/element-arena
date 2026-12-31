import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { board, CHOSEN, OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
const FPS = 12;
// One whole round: four turns of 3.6 s (scripts/boss-frames/css.mjs).
const SECONDS = 14.4;

/** The parts' own clocks, set by hand: every frame is exact, none dropped. */
test("a film of 3, 4 and 5 stars", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1100, height: 300 * CHOSEN.length + 100 },
  });
  const page = await context.newPage();
  await openLobby(page);
  await board(page, "3, 4 and 5 stars", CHOSEN, [150, 32], {
    levels: [3, 4, 5],
    // The class of a portrait that stands alone, so its parts play.
    wrapper: "ip-worn-frame",
  });
  const frames = `${OUT}/film`;
  mkdirSync(frames, { recursive: true });
  const el = page.locator("#frame-board");
  for (let i = 0; i < Math.round(FPS * SECONDS); i++) {
    await page.evaluate(
      (ms) => {
        for (const a of document
          .querySelector("#frame-board")!
          .getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = ms;
        }
      },
      (i * 1000) / FPS,
    );
    await el.screenshot({
      path: `${frames}/${String(i).padStart(3, "0")}.png`,
    });
  }
  execFileSync("ffmpeg", [
    ..."-y -loglevel error -framerate".split(" "),
    String(FPS),
    "-i",
    `${frames}/%03d.png`,
    ..."-vf pad=ceil(iw/2)*2:ceil(ih/2)*2 -pix_fmt yuv420p -crf 17".split(" "),
    `${OUT}/film.mp4`,
  ]);
  rmSync(frames, { recursive: true });
  await context.close();
});
