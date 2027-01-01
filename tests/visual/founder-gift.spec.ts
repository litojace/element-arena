import { expect, test } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { FOUNDER_TOP_UP } from "../../packages/shared/src/founder-pack";
import { openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { buttonProblems, goldRoom } from "./reward-pack-measure";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The thank-you for the coins the Founder pack gained (iap/founder-gift.ts;
// owner, 1 Jan 2027): one card of coins over the Lobby, seen once, with the
// heading and the line in the player's language.
const RUNS: {
  lang: Locale;
  width: number;
  height: number;
  island?: boolean;
}[] = [
  { lang: "en", width: 667, height: 375 },
  { lang: "vi", width: 667, height: 375 },
  { lang: "es", width: 667, height: 375 },
  { lang: "zh-Hans", width: 667, height: 375 },
  { lang: "ja", width: 667, height: 375 },
  { lang: "ko", width: 667, height: 375 },
  { lang: "en", width: 844, height: 390 },
  { lang: "vi", width: 844, height: 390 },
  { lang: "es", width: 844, height: 390 },
  { lang: "en", width: 852, height: 393, island: true },
  { lang: "en", width: 1440, height: 900 },
];
for (const { lang, width, height, island } of RUNS) {
  const label = `${lang}-${width}x${height}${island ? "-island" : ""}`;
  test(`thanks an earlier buyer once, whole on the screen (${label})`, async ({
    browser,
  }, info) => {
    const phone = width < 1000;
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        ([id, coins]) => {
          localStorage.setItem("ea-locale", id as string);
          (window as { __founderGift?: unknown }).__founderGift = coins;
        },
        [lang, FOUNDER_TOP_UP.coins],
      );
      const errors = await openLobby(page);
      if (island) await setInsets(page, ISLAND);
      const pack = page.locator("#reward-reveal.is-pack");
      await expect(pack).toBeVisible();
      await expect(pack.locator(".reveal-heading")).toHaveText(
        MESSAGES[lang]["shop.founder.gift"],
      );
      await expect(pack.locator(".reveal-line")).toContainText("10,000");
      await expect(pack.locator(".reveal-line")).toContainText("6,000");
      const card = pack.locator(".reveal-card");
      await expect(card).toHaveCount(1);
      await expect(card).toHaveClass(/is-flipped/);
      await expect(card.locator(".reveal-name")).toContainText("4,000");
      await page.waitForTimeout(1200);
      await settle(page);

      // The one card and the button sit on the screen's middle line.
      const button = pack.locator("button");
      await expect(button).toHaveCount(1);
      await expect(button).toHaveClass(/primary/);
      const middle = (await pack
        .locator(".reveal-pack")
        .evaluate(
          (e) =>
            e.getBoundingClientRect().left +
            e.getBoundingClientRect().width / 2,
        ))!;
      for (const part of [card, button]) {
        const b = (await part.boundingBox())!;
        expect(Math.abs(b.x + b.width / 2 - middle)).toBeLessThanOrEqual(1);
      }
      for (const part of [".reveal-heading", ".reveal-line", "button"]) {
        const b = (await pack.locator(part).boundingBox())!;
        expect(b.y, part).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, part).toBeLessThanOrEqual(height);
      }
      expect(
        (await card.boundingBox())!.height,
        "a card tall enough to read",
      ).toBeGreaterThan(120);
      expect(await buttonProblems([button])).toEqual([]);
      const room = await goldRoom(button);
      expect(Math.min(room.left, room.right)).toBeGreaterThanOrEqual(1.05);
      const lobby = page.locator(".lobby-layer");
      await lobby.evaluate(
        (e) => ((e as HTMLElement).style.visibility = "hidden"),
      );
      expect(
        await layoutProblems(page, {
          inset: island ? ISLAND : undefined,
          phone,
        }),
      ).toEqual([]);
      await lobby.evaluate((e) => ((e as HTMLElement).style.visibility = ""));
      await expectMarksWhole(page, `founder-gift-${label}`);
      await snap(page, info, `founder-gift-${label}`);

      // The server was told as it opened; closed, it stays away.
      expect(
        await page.evaluate(
          () => (window as { __founderGift?: number }).__founderGift,
        ),
      ).toBe(0);
      await button.click();
      await page.waitForTimeout(600);
      await expect(pack).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
