/**
 * The "What's new" carousel's pictures (docs/instagram.md, post 17): the
 * 1 Dec update as a phone shows it, the whole screen, in Poster, on the
 * owner's iPhone size held sideways (956 × 440 at 3×, with its Dynamic
 * Island's safe areas). The player is "Blaze" with Pyranda (as the App
 * Store scenes); everyone else is the visual harness's made-up players.
 * Every coin count is blurred where it stands (no amounts of the game's
 * money outside the game).
 *
 * - lobby: Friday 7:10 PM Pacific, Golden Hour on (golden-hour.ts), and a
 *   win streak of 4 with a bounty on it (BOUNTY, the Lobby's streak chip).
 * - shards: the Shop's Mythic Hall, Cindrake's Mythical on the way with its
 *   Void Shards (the harness's economy: 120/300, MYTHIC_SHARDS).
 * - plaza: a rainbow gift box (PLAZA_GIFT) bursting by the fountain, the
 *   players near it sparkling.
 *
 * Writes instagram-clips/news/<name>.png.
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts news
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  lookShown,
  openLobby,
  openPlaza,
  settle,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { player } from "../app-store/scenes";

const OUT = "instagram-clips/news";
const INSET = { left: 62, right: 62, bottom: 21, top: 0 };
const QUIET = `
  .coin-chip > b, .ui-coin + b, .coin-chip span { filter: blur(10px) !important; }
  #toast { display: none !important; }
`;
const phone = async (page: Page) => {
  await page.evaluate((inset) => {
    for (const [key, value] of Object.entries(inset))
      document.documentElement.style.setProperty(`--safe-${key}`, `${value}px`);
  }, INSET);
  await page.addStyleTag({ content: QUIET });
};

for (const name of ["lobby", "shards", "plaza"] as const)
  test(`news ${name}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 956, height: 440 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await player(page);
      mkdirSync(OUT, { recursive: true });
      if (name === "lobby") {
        // A streak of 4 against people: the bounty's on.
        await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: `${await response.text()}
const streakFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const r = await streakFetch(input, init);
  if (!String(input).endsWith("/api/economy")) return r;
  const body = await r.clone().json();
  body.pvpStreak = { now: 4, best: 6 };
  return Response.json(body);
};`,
          });
        });
        // Friday 7:10 PM Pacific: Golden Hour, 1:50 left.
        await page.clock.setFixedTime(new Date("2026-12-04T19:10:00-08:00"));
        await openLobby(page);
        expect(await lookShown(page)).toBe("poster");
        await phone(page);
        await expect(page.locator("#lobby-golden")).toContainText(
          "Golden Hour 2×",
        );
        await expect(page.locator("#lobby-streak-chip")).toHaveText("Streak 4");
      } else if (name === "shards") {
        await shopServer(page, {});
        await openLobby(page);
        await phone(page);
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await expect(page.locator(".fit-room")).toBeVisible();
        await page.click('[data-ui-section="mythic"]');
        await settle(page);
        const row = page.locator('[data-fit-fighter="cindrake"]');
        if (await row.count()) await row.first().click();
        await settle(page);
        await page
          .locator('[data-ui-item="cindrake-sunforged"]')
          .first()
          .click();
        await settle(page);
        await expect(page.locator("[data-fit-region=body]")).toContainText(
          "120/300",
        );
      } else {
        await openPlaza(page);
        await phone(page);
        await page.evaluate(
          ([x, y]) => (window as any).__plazaPosition(x, y),
          [PLAZA_FOUNTAIN.x, PLAZA_FOUNTAIN.y + 210],
        );
        await page.waitForTimeout(1500);
        // Nova's rainbow box lands by the player: everyone near it sparkles.
        // Nova stands up and to the left, clear of the square's lamp posts.
        await page.evaluate(
          ([x, y]) => (window as any).__plazaOtherGift(x, y, false, true),
          [PLAZA_FOUNTAIN.x - 120, PLAZA_FOUNTAIN.y + 120],
        );
        await expect
          .poll(() =>
            page.evaluate(() =>
              ((window as any).__plaza.gifts() as any[]).some((g) => g.rainbow),
            ),
          )
          .toBe(true);
        // A few frames a moment apart: pick one by eye.
        for (let f = 0; f < 4; f++) {
          await page.waitForTimeout(f ? 450 : 900);
          writeFileSync(`${OUT}/plaza-${f}.png`, await page.screenshot());
        }
        return;
      }
      await page.waitForTimeout(600);
      writeFileSync(`${OUT}/${name}.png`, await page.screenshot());
    } finally {
      await context.close();
    }
  });
