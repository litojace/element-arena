/**
 * Takes the launch Reel's cover picture (README.md here): one moment of a
 * filmed fight, from close up, filling the whole 9:16 frame. Writes
 * OUT/cover/<dump>-<frame>-<height>.png at 1080 x 1920 for cover.ts to put
 * the words on.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts cover.spec.ts
 *
 * To choose another moment: DUMP=<dump> FRAMES=70,76 HEIGHTS=400,520 (the
 * world height shown) takes one picture of each pair.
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
const heights = list(process.env.HEIGHTS) ?? [COVER_SHOT.height];

const SCALE = 2;
const PART = { width: COVER.width / SCALE, height: COVER.height / SCALE };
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
    const camera = (f: number, height: number) => {
      const seen = where[f].filter((s) => s.alive);
      const middle = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
      return {
        x: middle(seen.map((s) => s.x)),
        y: middle(seen.map((s) => s.y)) + COVER_SHOT.down * height,
        z: game.height / height,
      };
    };
    const last = WARM + Math.max(...frames);
    for (let f = 0; f <= last; f++) {
      await showSteered(page, f, camera(f, heights[0]));
      await step(page);
      if (!frames.includes(f - WARM)) continue;
      for (const height of heights) {
        await page.evaluate(
          (cam) => ((window as any).__previewCam = cam),
          camera(f, height),
        );
        await page.screenshot({
          path: coverFile(dump, f - WARM, height),
          clip: { x: (PAGE.width - PART.width) / 2, y: 0, ...PART },
          animations: "allow",
        });
      }
    }
  } finally {
    await context.close();
  }
});
