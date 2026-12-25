import { expect, test } from "@playwright/test";
import {
  KEEPER_KNOCKOUT,
  STORY_KNOCKOUTS,
} from "../../packages/shared/src/journey";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { goToTrail, openWorld } from "./story-trails-open";
import { layoutProblems } from "./ui-measure";

// Every star of a chapter brings its Keeper's knockout finish: seen on the
// 24-star chest's card, and up close, on each chapter's own trail. (Chapter
// 1's in every size: knockout-finish.spec.ts.)
const FINISHES = [
  KEEPER_KNOCKOUT.cragmuff,
  KEEPER_KNOCKOUT.tidelotl,
  KEEPER_KNOCKOUT.inkpurr,
  KEEPER_KNOCKOUT.snoozaku,
  KEEPER_KNOCKOUT.prismell,
  KEEPER_KNOCKOUT.lumiwick,
  KEEPER_KNOCKOUT.stormTwins,
];

for (const lang of ["vi", "es"])
  test(`each chapter's 24-star chest shows its Keeper's finish (${lang})`, async ({
    browser,
  }, info) => {
    test.setTimeout(300_000);
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    await openWorld(page, lang);
    for (const [i, finish] of FINISHES.entries()) {
      const order = i + 1;
      await goToTrail(page, order);
      await page
        .locator('.wt-chest[data-wm-chest="24"]')
        .evaluate((e) => (e as HTMLElement).click());
      const card = page.locator(".wm-card.is-chest");
      // Its own Keeper's, and no other's.
      const shown = await card
        .locator("[data-wm-item]")
        .evaluateAll((all) => all.map((e) => e.getAttribute("data-wm-item")!));
      const all = STORY_KNOCKOUTS.map((k) => k.id);
      expect(shown.filter((id) => all.includes(id))).toEqual([finish.id]);
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await snap(page, info, `keeper-chest-${order}-${lang}`);
      await card.locator(`[data-wm-item="${finish.id}"]`).click();
      const preview = page.locator(".item-preview");
      await expect(preview).toBeVisible();
      await settle(page);
      await expectMarksWhole(page, `keeper-finish-${order}-${lang}`);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await snap(page, info, `keeper-finish-${order}-${lang}`);
      await page.keyboard.press("Escape");
      await expect(preview).toHaveCount(0);
    }
    await page.close();
  });
