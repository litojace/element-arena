import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { covered, mark, seen } from "./new-marks-page";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The NEW marks outside the Wardrobe (docs/new-marks.md): a title on the
// player card and a den, each until it is tapped, with a quiet mark on the
// way there. (The chat's stickers: secret-stickers.spec.ts.)

const id = (n: number) => `22222222-2222-4222-8222-22222222222${n}`;
const TITLES = [
  { id: id(2), name: "Mountain Conqueror", color: "#ffcf66" },
  { id: id(3), name: "Lightkeeper", color: "#ffe27a" },
  { id: id(4), name: "Lantern Keeper", color: "#b39bff" },
];
const WON = [`title-${id(3)}`, `title-${id(4)}`];
const card = "#account-profile";
const den = "#hub-den";
const chip = (n: number) => `[data-profile-title="${id(n)}"]`;
const denTile = (name: string) => `[data-den="${name}"]`;
const titlesTab = '[data-ui-profile-tab="titles"]';

async function start(page: Page, fresh: string[], lang: Locale = "en") {
  await shopServer(page, { titles: TITLES, fresh });
  await page.addInitScript((l) => {
    localStorage.setItem("ea-locale", l);
    (window as unknown as { __dens: object }).__dens = {
      den: "club",
      owned: ["roof"],
    };
  }, lang);
  await skipTour(page);
  return openLobby(page);
}

test("a title is new until its chip is tapped", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await start(page, WON);
  await expect(mark(page, card)).toHaveCount(1);
  // A title is not the Wardrobe's.
  await expect(
    mark(page, '.lobby-rail [data-lobby-action="wardrobe"]'),
  ).toHaveCount(0);
  await page.click(card);
  await expect(mark(page, titlesTab)).toHaveCount(1);
  await page.click(titlesTab);
  const order = () =>
    page
      .locator("[data-profile-title]")
      .evaluateAll((all) =>
        all.map((e) => (e as HTMLElement).dataset.profileTitle),
      );
  const before = await order();
  await expect(mark(page, ".pf-titles")).toHaveCount(2);
  await expect(mark(page, chip(2))).toHaveCount(0);
  await page.waitForTimeout(1800);
  expect(await seen(page)).toEqual([]);
  await page.click(chip(3));
  await expect(mark(page, chip(3))).toHaveCount(0);
  await expect(mark(page, titlesTab)).toHaveCount(1);
  await expect(page.locator(chip(4))).toBeEnabled();
  await page.click(chip(4));
  await expect(mark(page, titlesTab)).toHaveCount(0);
  await expect(mark(page, card)).toHaveCount(0);
  expect(await order()).toEqual(before);
  await expect.poll(() => seen(page)).toEqual(WON);
  expect(errors).toEqual([]);
});

test("a den is new until its tile is tapped", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await start(page, ["den-roof"]);
  await expect(mark(page, den)).toHaveCount(1);
  await expect(page.locator(den)).toHaveAccessibleName(
    `${MESSAGES.en["hub.den.aria"]}, ${MESSAGES.en["fighters.new"]}`,
  );
  await page.click(den);
  await expect(mark(page, denTile("roof"))).toHaveText("New");
  await expect(mark(page, ".den-grid")).toHaveCount(1);
  await page.click(denTile("tree"));
  await expect(mark(page, denTile("roof"))).toHaveCount(1);
  await page.click(denTile("roof"));
  await expect(mark(page, denTile("roof"))).toHaveCount(0);
  await expect(mark(page, den)).toHaveCount(0);
  await expect(page.locator(den)).toHaveAccessibleName(
    MESSAGES.en["hub.den.aria"],
  );
  await expect.poll(() => seen(page)).toEqual(["den-roof"]);
  expect(errors).toEqual([]);
});

const SIZES = [
  { width: 667, height: 375, langs: ["en", "es", "vi"] },
  { width: 844, height: 390, langs: ["en"] },
  { width: 852, height: 393, langs: ["en"], island: true },
  { width: 1440, height: 900, langs: ["en"] },
] as { width: number; height: number; langs: Locale[]; island?: boolean }[];
for (const size of SIZES)
  for (const lang of size.langs) {
    const name = `${size.width}x${size.height}-${lang}`;
    test(`titles' and dens' marks stand clear at ${name}`, async ({
      browser,
    }, info) => {
      const phone = size.height < 500;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
      });
      try {
        const page = await context.newPage();
        const errors = await start(page, [...WON, "den-roof"], lang);
        if (size.island) await setInsets(page, ISLAND);
        const inset = size.island ? ISLAND : undefined;
        const check = async (where: string) => {
          await settle(page);
          expect(await layoutProblems(page, { inset, phone })).toEqual([]);
          await expectMarksWhole(page, `${where} at ${name}`);
          expect(await covered(page), where).toEqual([]);
          await snap(page, info, `new-marks-${where}-${name}`);
        };
        await expect(mark(page, card)).toHaveCount(1);
        await check("top-bar");
        await page.click(card);
        await page.click(titlesTab);
        await check("titles");
        // The mark takes no room from the row: every tab still fits, also
        // with the next one chosen (a chosen tab is wider).
        const row = page.locator(".profile-panel .ui-tabs");
        const over = () => row.evaluate((e) => e.scrollWidth - e.clientWidth);
        expect(await over()).toBeLessThanOrEqual(0);
        await page.click('[data-ui-profile-tab="mastery"]');
        await expect(mark(page, titlesTab)).toHaveCount(1);
        await check("beside-mastery");
        expect(await over()).toBeLessThanOrEqual(0);
        await page.click(".profile-panel .ui-close");
        await page.click(den);
        await page
          .locator(denTile("roof"))
          .evaluate((e) => e.scrollIntoView({ block: "center" }));
        await check("dens");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
