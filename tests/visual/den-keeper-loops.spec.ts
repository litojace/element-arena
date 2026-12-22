import { expect, test, type Page } from "@playwright/test";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { BODIES, inDen, openAt, SIZES } from "./den-keepers-stage";
import { askReducedMotion } from "./helpers";

// The small Keepers breathe, hover and flicker for as long as the den shows
// (tests/unit/ui-theme.test.ts names that one rule), on terms: none of it
// runs while the Lobby is hidden whole, nor with Reduce motion.
const loops = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) =>
            a.playState === "running" &&
            a.effect!.getTiming().iterations === Infinity &&
            !!(a.effect as KeyframeEffect).target!.closest("#lobby-keepers"),
        ).length,
  );

test("the Keepers' loops rest while the Lobby is hidden, and with Reduce motion", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], {
    friends: DEN_KEEPER_IDS,
    home: DEN_KEEPER_IDS,
  });
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    await expect.poll(() => loops(page)).toBeGreaterThan(3);
    // PLAY's mode screen covers the whole Lobby.
    await page.locator("#lobby-play").click();
    await expect(page.locator(".play-modes")).toBeVisible();
    await expect.poll(() => loops(page)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(".play-modes")).toHaveCount(0);
    await expect.poll(() => loops(page)).toBeGreaterThan(3);
    await askReducedMotion(page, true);
    await expect.poll(() => loops(page)).toBe(0);
    await page.waitForTimeout(3000);
    expect(await loops(page)).toBe(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
