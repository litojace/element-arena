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

test("every frame on a light card", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await openLobby(page);
  await board(page, "On a light card", CHOSEN, [112, 32], { light: true });
  await page
    .locator("#frame-board")
    .screenshot({ path: `${OUT}/${NAME}-light.png` });
  await context.close();
});

for (const [name, title, attribute, value] of [
  ["low", "Graphics: Low", "uiEffects", "light"],
  ["reduced", "Reduce motion", "motion", "reduced"],
] as const)
  test(`every frame on ${title}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await openLobby(page);
    await page.evaluate(
      ([key, value]) => {
        document.documentElement.dataset[key] = value;
      },
      [attribute, value],
    );
    await board(page, title, CHOSEN, [112, 32], {
      wrapper: "ip-worn-frame",
    });
    await page
      .locator("#frame-board")
      .screenshot({ path: `${OUT}/${NAME}-${name}.png` });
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
  // With the star row, then without it: the frame alone must tell the level.
  for (const kind of ["header", "bare"]) {
    if (kind === "bare")
      await page.addStyleTag({
        content: ".frame-stars{visibility:hidden!important}",
      });
    for (const [frame] of CHOSEN)
      for (const stars of LEVELS) {
        await wearInHeader(page, frame, stars);
        await page.waitForTimeout(250);
        await page.screenshot({
          path: `${OUT}/${kind}-${frame}-${stars}.png`,
          clip: { x: 0, y: 0, width: 230, height: 72 },
        });
      }
  }
  await context.close();
});
