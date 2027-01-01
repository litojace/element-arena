// The red Lobby button of the results always means the Lobby (owner, 30 Dec
// 2026): after a bot, and after a raid and a climb, which used to open their
// own page under the same word.
import { expect, test } from "@playwright/test";
import { ENDS, NO_INSET, playOut } from "../../scripts/results-2-0/ends";
import { settle, snap } from "./helpers";

const SIZE = { width: 667, height: 375 };

for (const [name, id] of [
  ["bot-win", "return"],
  ["raid-clear", "raid-exit"],
  ["spire-fall", "raid-exit"],
] as const)
  test(`Lobby after ${name} opens the Lobby`, async ({ browser }, info) => {
    const end = ENDS.find((e) => e.name === name)!,
      context = await browser.newContext({
        viewport: SIZE,
        isMobile: true,
        hasTouch: true,
      });
    try {
      const page = await context.newPage(),
        errors = await playOut(page, end, { inset: NO_INSET, lang: "en" }),
        button = page.locator(`#${id}`);
      await expect(button).toHaveText("Lobby");
      await expect(button).toHaveAccessibleName("Back to the Lobby");
      await button.tap();
      await expect(page.locator("body")).not.toHaveClass(/\bbattle-active\b/);
      await expect(page.locator("#lobby-play")).toBeVisible();
      await settle(page);
      // No page of a raid's or the Spire's over it, now or a moment later.
      await expect(page.locator(".raid-screen")).toHaveCount(0);
      await page.locator("#lobby-play").click({ trial: true });
      await snap(page, info, `results-lobby-${name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
