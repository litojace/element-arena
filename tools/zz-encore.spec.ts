import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { expectNoFontFallback } from "./font-fallback";
import { settle } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openTrail, pickStop } from "./story-trail-open";
import { ISLAND } from "./ui-measure";
const ch = STORY_CHAPTERS.filter((c) => c.order <= 4);
const rows = ch.flatMap((c) => c.stages).map(({ id }) => ({ id, stars: 7, encore: false, bestSeconds: 90, clears: 1 }));
const state = buildStoryState({ stages: rows, claims: rows.map((r) => `stage:${r.id}`) }, ch.map((c) => ({ chapter: c.id, released: true })), STORY_CONTENT, STORY_CHAPTERS);
for (const size of [{ width: 667, height: 375 }, { width: 852, height: 393, inset: ISLAND }])
  test.describe(String(size.width), () => {
    test.use({ viewport: { width: size.width, height: size.height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    test("T8 es", async ({ page }) => {
      await openTrail(page, "es", state, { ...size, region: 4 });
      await pickStop(page, "c4-t8");
      await settle(page);
      const card = page.locator(".wm-card");
      await expect(card).toContainText("Aquí Snoozaku pega casi el doble. Sin monedas, pura gloria.");
      expect(await card.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
      await expectNoFontFallback(page, "es");
      await expectMarksWhole(page, "es");
      await page.screenshot({ path: `${process.env.OUT}/t8-encore-es-${size.width}x${size.height}.png` });
    });
  });
