/**
 * PLAY's mode screen today and with the story first, and the two small
 * signs: OUT=<folder>, SCALE=1|2, LANGS=en,vi,es.
 */
import { expect, test, type Browser } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  PHONE,
  SMALL,
  playOut,
  settled,
} from "../results-2-0/ends";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { run, SIZES } from "./on-page";

const OUT = process.env.OUT!;
const SCALE = Number(process.env.SCALE ?? 1);
const LANGS = (process.env.LANGS ?? "en").split(",") as ("en" | "vi" | "es")[];

async function lobby(browser: Browser, w: number, h: number, lang: string) {
  const phone = w < 1300;
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: SCALE,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  await openLobby(page);
  if (w === 852) await setInsets(page, ISLAND);
  await page.waitForTimeout(2500);
  await run(page, "speakDemo");
  return page;
}

for (const lang of LANGS) {
  for (const [w, h] of SIZES)
    test(`PLAY ${w} ${lang}`, async ({ browser }) => {
      const page = await lobby(browser, w, h, lang);
      for (const moment of [null, "before", "underway"]) {
        await page.locator("#lobby-play").click();
        await expect(page.locator(".play-modes")).toBeVisible();
        if (moment) await run(page, "storyFirst", moment);
        await page.waitForTimeout(3000);
        await settle(page);
        await page.screenshot({
          path: `${OUT}/play-${lang}-${w}-${moment ?? "today"}.png`,
        });
        await page.locator("[data-play-close]").click();
        await expect(page.locator(".play-modes")).toHaveCount(0);
      }
    });
  test(`the strange note ${lang}`, async ({ browser }) => {
    const [w, h] = lang === "en" ? [852, 393] : [667, 375];
    const page = await lobby(browser, w, h, lang);
    await run(page, "hearsTheNote");
    await page.locator("#lobby-fighter-tap").click();
    await expect(page.locator("#lobby-emote-bubble")).toBeVisible();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/sign-lobby-${lang}.png` });
  });
  test(`the results line ${lang}`, async ({ browser }) => {
    const small = lang !== "en";
    const context = await browser.newContext({
      viewport: small ? SMALL : { width: 852, height: 393 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: SCALE,
    });
    const page = await context.newPage();
    await playOut(
      page,
      ENDS.find((e) => e.name === "duel-win")!,
      small ? { inset: NO_INSET, lang } : PHONE,
    );
    await settled(page);
    await page.screenshot({ path: `${OUT}/sign-results-${lang}-today.png` });
    await run(page, "speakDemo");
    await run(page, "resultsLine");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/sign-results-${lang}.png` });
  });
}
