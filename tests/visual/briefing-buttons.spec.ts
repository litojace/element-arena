import { expect, test } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { briefingReady, openStageRoom } from "./story-stage-open";
import { settle } from "./helpers";

/*
 * A Keeper's briefing has two buttons in one narrow column. On the smallest
 * phone, in every language, each thing the gold one can say (loading, ready,
 * waiting for the others) stands on it with room at both sides.
 */
for (const { id: lang } of LOCALES)
  test(`the briefing's gold button holds all it says (${lang})`, async ({
    browser,
  }) => {
    const words = MESSAGES[lang];
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    await openStageRoom(page, "c1-t8", lang);
    await briefingReady(page);
    await settle(page);
    for (const { said, held } of [
      { said: words["raid.brief.ready"], held: false },
      { said: words["raid.brief.waiting"], held: true },
      {
        said: words["raid.brief.loading"].replace("{percent}", "100"),
        held: true,
      },
    ]) {
      const room = await page.locator("#raid-instructions").evaluate(
        (button, { said, held }) => {
          (button as HTMLButtonElement).disabled = held;
          const label = button.querySelector("span")!;
          label.textContent = said;
          const words = document.createRange();
          words.selectNodeContents(label);
          const at = words.getBoundingClientRect();
          const gold = button.getBoundingClientRect();
          return {
            sides: Math.min(at.left - gold.left, gold.right - at.right),
            lines: new Set(
              [...words.getClientRects()].map((r) => Math.round(r.top)),
            ).size,
          };
        },
        { said, held },
      );
      expect(room.lines, said).toBe(1);
      expect(room.sides, `${said}: room beside it`).toBeGreaterThanOrEqual(12);
    }
    await page.close();
  });
