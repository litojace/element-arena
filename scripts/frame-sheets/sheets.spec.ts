import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { board, CHOSEN, LEVELS, OUT, wearInHeader } from "./stage";

mkdirSync(OUT, { recursive: true });
const NAME = process.env.FRAMES_NAME ?? "frames";

test("every frame at every star level", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await openLobby(page);
  await board(
    page,
    "Large, and at the Lobby header's real size",
    CHOSEN,
    [112, 32],
  );
  await page.locator("#frame-board").screenshot({ path: `${OUT}/${NAME}.png` });
  await context.close();
});

test("the Lobby header at a phone's size", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await openLobby(page);
  for (const [frame] of CHOSEN)
    for (const stars of LEVELS) {
      await wearInHeader(page, frame, stars);
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `${OUT}/header-${frame}-${stars}.png`,
        clip: { x: 0, y: 0, width: 230, height: 72 },
      });
    }
  await context.close();
});
