/** Frames of each story card direction moving in the real Lobby:
 *  OUT=<folder>, then card-directions-clip.py. */
import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import {
  alreadyTold,
  storyAfter,
  storyIs,
} from "../../tests/visual/story-told";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { runIn } from "./on-page";

const SECONDS = 7,
  FPS = 20;
for (const d of ["now", "a", "b", "c", "d", "c*1.3"])
  test(`clip ${d}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 852, height: 393 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
    await storyIs(page, storyAfter(3));
    await alreadyTold(page, { premiere: true, visited: 1 });
    await openLobby(page);
    await setInsets(page, ISLAND);
    await page.locator(".story-card").waitFor();
    await page.waitForTimeout(2500);
    const [dir, k] = d.split("*");
    await runIn(
      page,
      "card-directions.ts",
      "showDirection",
      dir,
      Number(k ?? 1),
    );
    await settle(page);
    const out = `${process.env.OUT}/clip-${d.replace("*", "x")}`;
    mkdirSync(out, { recursive: true });
    const s = (await page.locator(".lobby-star").boundingBox())!;
    const clip = { x: s.x - 40, y: s.y - 8, width: 142, height: 156 };
    for (let i = 0; i < SECONDS * FPS; i++) {
      await runIn(page, "card-directions.ts", "holdAt", (i * 1000) / FPS);
      await page.screenshot({
        path: `${out}/${String(i).padStart(3, "0")}.png`,
        clip,
      });
    }
    await context.close();
  });
