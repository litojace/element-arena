/**
 * Takes the launch Reel's cover picture (README.md here): one moment of a
 * filmed fight, from close up, filling the whole 9:16 frame. Writes
 * OUT/cover/<dump>-<frame>-<height>.png at 1620 x 2880 for cover.ts to put
 * the words on.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts cover.spec.ts
 *
 * To choose another moment: DUMP=<dump> FRAMES=70,76 HEIGHT=400 (the world
 * height shown) ON=me,p2 (who it frames) takes one picture of each frame.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { cameraView, showSteered } from "../../app-store/preview/battles";
import { freezeClock, step } from "../../app-store/preview/film";
import { COVER } from "../../tiktok/safe-zone";
import { WARM } from "./cast-window";
import { openFight } from "./open-fight";
import { OUT } from "./plan";
import { COVER_SHOT, coverFile } from "./cover-shot";

const list = (v: string | undefined) => v?.split(",").map(Number);
const dump = process.env.DUMP ?? COVER_SHOT.dump;
const frames = list(process.env.FRAMES) ?? [COVER_SHOT.frame];
const height = Number(process.env.HEIGHT) || COVER_SHOT.height;
const on = process.env.ON?.split(",") ?? COVER_SHOT.on;

/** Drawn at 3x and shown at 2x, which smooths the game's fine edges. */
const SCALE = 3;
const PART = { width: COVER.width / 2, height: COVER.height / 2 };
/** Landscape, as the game runs; the picture is its middle. */
const PAGE = { width: 1100, height: PART.height, scale: SCALE };

test("cover", async ({ browser }) => {
  test.setTimeout(900_000);
  mkdirSync(`${OUT}/cover`, { recursive: true });
  const { page, context, where } = await openFight(browser, dump, {
    page: PAGE,
    seen: PART.width,
  });
  try {
    // The fighters and their fight, without names, health or callouts.
    await page.addStyleTag({
      content: `.player-nameplate, [class*="ult-callout"] { visibility: hidden !important; }`,
    });
    await freezeClock(page);
    const game = await cameraView(page);
    const camera = (f: number) => {
      const seen = where[f].filter((s) => on.includes(s.id));
      const middle = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
      return {
        x: middle(seen.map((s) => s.x)) + COVER_SHOT.shift.x,
        y: middle(seen.map((s) => s.y)) + COVER_SHOT.shift.y,
        z: game.height / height,
      };
    };
    const last = WARM + Math.max(...frames);
    for (let f = 0; f <= last; f++) {
      await showSteered(page, f, camera(f));
      await step(page);
      if (frames.includes(f - WARM))
        await page.screenshot({
          path: coverFile(dump, f - WARM, height),
          clip: { x: (PAGE.width - PART.width) / 2, y: 0, ...PART },
          animations: "allow",
        });
    }
  } finally {
    await context.close();
  }
});
