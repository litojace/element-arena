import { expect, test } from "@playwright/test";
import { ARENA_WAIT_MAX_MS } from "../../apps/client/src/arena-wait";
import { BRIEFING } from "./briefing-page";
import { openStageRoom } from "./story-stage-open";

/*
 * A briefing's picture is only looked at: the ready button never waits for
 * it, and whoever taps before the cast is drawn goes into the fight.
 */
test("the button is ready while the place's pictures never come", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  let held = 0;
  // Held, never answered: a connection that stalls.
  await page.route(/story\/comic\/.*\.webp/, (route) => {
    // (The dev server's own module that names the picture goes through.)
    if (route.request().resourceType() === "script") return route.fallback();
    held++;
  });
  const errors = await openStageRoom(page, "c1-t3", "en");
  // (Sooner than the loading screen gives up on what never comes.)
  await expect(page.locator("#raid-instructions")).toHaveAttribute(
    "data-ready-state",
    "ready",
    {
      timeout: ARENA_WAIT_MAX_MS * 0.9,
    },
  );
  expect(held, "the place's pictures were asked for").toBeGreaterThan(0);
  await expect(page.locator(".bf-comic.is-drawn")).toHaveCount(0);
  await page.locator("#raid-instructions").click();
  await page.evaluate(() => {
    const w = window as any;
    w.__snap = { ...w.__snap, phase: "countdown", remaining: 3 };
    w.__push();
  });
  await expect(page.locator(BRIEFING)).toHaveCount(0);
  await expect(page.locator(".bf-leaving")).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.close();
});
