/**
 * Films how the match ends in the game itself (README.md here): its results
 * screen, where the winner plays their victory alone on the court and then
 * all four come up on the podium. To OUT/raw/<take>-winner.mp4.
 *
 *   TAKE=<take> npx playwright test \
 *     --config scripts/instagram/landscape-reel/playwright.config.ts winner.spec.ts --trace off
 *
 * STILLS=<n> writes every n-th frame as a picture instead.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { steerCamera, type Patches } from "../../app-store/preview/battles";
import { film } from "../../app-store/preview/film";
import { NO_INSET, playOut, type End } from "../../results-2-0/ends";
import { LOADS, dealAgain, stopClockAfter } from "../reels-2-0/repeatable";
import { matchLog } from "./match-log";
import { FPS, OUT, WIDE, WINNER_SECONDS } from "./plan";
import { TAKES } from "./takes";
import { FILMED, SCALE, WINNER_LOOK } from "./winner-look";

const take = process.env.TAKE ?? "";
const stills = Number(process.env.STILLS) || 0;
/** The match's own last snapshot: its four, their rounds and who won. */
function lastSnapshot(victory: string) {
  const dump = `${OUT}/dumps/${take}.json`;
  const last = JSON.parse(readFileSync(dump, "utf8")).at(-1);
  // The fifth only looked on, for the camera (dump.ts).
  const players = last.players.filter((p: { id: string }) => p.id !== "me");
  const winner = players[matchLog(take).winner];
  if (winner?.id !== last.winner)
    throw new Error(`winner: ${dump} says ${last.winner}, not ${winner?.id}`);
  winner.raidLook = { victory };
  return { players, scores: last.scores, winner: last.winner };
}

/** The winner alone is shown larger than the stage draws its fighters: drawn
 * with more pixels here, so the lines stay sharp (../launch-reel/sharp-court.ts). */
const SHARP: Patches = {
  "render-budget.ts": [
    [
      "Math.min(3, Number.isFinite(dpr) ? dpr : 1)",
      "3",
      "a stage fighter's density",
    ],
  ],
};

/** Laid out for the film from the start: the stage is made in this size. */
const filmed = (page: Page) =>
  page.addInitScript((css) => {
    addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
    });
  }, WINNER_LOOK);

test(`winner ${take}`, async ({ browser }) => {
  test.setTimeout(1_800_000);
  const { of, victory: worn } = TAKES[take];
  const victory = process.env.VICTORY ?? worn;
  const { players, scores, winner } = lastSnapshot(victory);
  const context = await browser.newContext({
    viewport: { width: WIDE.width / SCALE, height: WIDE.height / SCALE },
    deviceScaleFactor: SCALE,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.clock.install();
    await filmed(page);
    await steerCamera(page, SHARP);
    const end: End = {
      name: take,
      what: "the Reel's match",
      room: { kind: "pvp", mode: "ffa" },
      watched: true,
      unsaved: true,
      seats: `s.players = ${JSON.stringify(players)}; s.scores = ${JSON.stringify(scores)};`,
      // Still playing: it ends below, on the film's own clock.
      end: "",
    };
    await playOut(page, end, { inset: NO_INSET, lang: "en", court: of.arena });
    await stopClockAfter(page, LOADS);
    await dealAgain(page, 1);
    await page.evaluate(
      ({ winner, filmed }) => {
        document.documentElement.classList.add(filmed);
        const w = window as any;
        Object.assign(w.__snap, { phase: "finished", winner });
        w.__push();
      },
      { winner, filmed: FILMED },
    );
    const folder = `${OUT}/stills/${take}-winner`;
    if (stills) mkdirSync(folder, { recursive: true });
    await film(
      page,
      stills ? null : `${OUT}/raw/${take}-winner.mp4`,
      Math.round(WINNER_SECONDS * FPS),
      async () => {},
      async (_, f) => {
        if (stills && f % stills === 0)
          await page.screenshot({
            path: `${folder}/${String(f).padStart(4, "0")}.png`,
            animations: "allow",
          });
      },
    );
  } finally {
    await context.close();
  }
});
