import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { openHub, openPlayModes, settle, skipTour } from "./helpers";
import { COMICS } from "../../apps/client/src/story/comic/comics";
const OUT = process.env.OUT!;
const c2 = STORY_CHAPTERS.find((c) => c.id === "c2")!;
const stages = STORY_CHAPTERS.flatMap((c) => c.stages).map(({ id }) => ({ id, stars: 7, encore: false, bestSeconds: 90, clears: 1 }));
const state = buildStoryState({ stages, claims: stages.map(({ id }) => `stage:${id}`) } as any, [{ chapter: "c1", released: true }, { chapter: "c2", released: true }] as any, 99 as any, STORY_CHAPTERS);
for (const [w, h] of [[667, 375], [844, 390], [1440, 900]] as const)
  for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
    test(`${w} ${lang}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: h < 500, hasTouch: h < 500, baseURL: "http://127.0.0.1:4179" });
      const page = await ctx.newPage();
      await skipTour(page);
      await page.addInitScript(({ state, lang, read }) => { (window as any).__story = state; localStorage.setItem("ea-locale", lang); localStorage.setItem("ea-reduce-motion", "on"); localStorage.setItem("ea-story-comics-read", JSON.stringify(read)); }, { state, lang, read: COMICS.map((c) => c.id) });
      await openHub(page); await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.locator('[data-wm-region="2"]').evaluate((e: HTMLElement) => e.click());
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view")).toHaveCount(1);
      await page.waitForTimeout(1500);
      await page.locator('[data-wm-stop="c2-t8"]').evaluate((e: HTMLElement) => e.click());
      await settle(page);
      const card = page.locator(".wm-card");
      await expect(card).toContainText("50%");
      console.log(w, lang, JSON.stringify(await card.evaluate((c) => ({ over: c.scrollHeight - c.clientHeight, wide: c.scrollWidth - c.clientWidth, bottom: Math.round(c.getBoundingClientRect().bottom), acts: [...c.querySelectorAll(".wm-acts button")].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.bottom)]; }) }))));
      await page.screenshot({ path: `${OUT}/${w}-${lang}.png` });
      await ctx.close();
    });
