/**
 * A story comic on a stepped clock: time moves only when a script says so,
 * its CSS animations with it, so a slow machine shows exactly what a phone
 * does. The clips and the page sheets of scripts/ read comics this way.
 */
import { expect, type Browser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openLobby, skipTour } from "../../tests/visual/helpers";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const PAGE_SIDE = `/@fs${ROOT}/scripts/comic-clip/page-side.ts`;
export const FPS = 30;
export const STEP = 1000 / FPS;

/** Runs `name` of page-side.ts in the page. */
export const call = (page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(
    async ({ from, name, args }) =>
      (await import(/* @vite-ignore */ from))[name](...args),
    { from: PAGE_SIDE, name, args },
  );

/**
 * Step the page past frame `frame`. Playwright's clock takes whole
 * milliseconds and rounds up, so each step is a whole number that keeps to
 * the frames' own times: 33.3 ms at every step ran the sound 2% slow.
 */
export async function step(page: Page, frame: number, every = STEP) {
  const ms = Math.round((frame + 1) * every) - Math.round(frame * every);
  await page.clock.runFor(ms);
  await call(page, "stepAnimations", ms);
}

/** Auto, on or off: off, the page stays; on, it is read from there. */
export const pressAuto = (page: Page) =>
  page.locator(".sc-auto").evaluate((b: HTMLElement) => b.click());

/** The comic open at its first frame, on the stepped clock. */
export async function openStepped(page: Page, id: string, you?: string) {
  await call(page, "openFilmed", { id, you });
  const comic = page.locator(".story-comic");
  await expect
    .poll(
      async () => {
        await page.clock.runFor(STEP);
        return comic.count();
      },
      { timeout: 60_000, intervals: [20] },
    )
    .toBe(1);
  await pressAuto(page);
}

/** The music a comic is read to, itself: the harness answers every song with
 *  silence (tests/visual/song-stand-in.ts). */
export const withReadingMusic = (page: Page) =>
  page.route(/\/story\/music\/[^/?]+\.m4a$/, (route) =>
    route.fulfill({
      body: readFileSync(
        `${ROOT}/apps/client/src/story/music/${basename(route.request().url())}`,
      ),
      contentType: "audio/mp4",
    }),
  );

/** The Lobby, its clock stopped, ready for a comic to open over it. */
export async function openAsAPhone(
  browser: Browser,
  {
    size,
    lang,
    scale,
    reduced = false,
    graphics,
  }: {
    size: { width: number; height: number };
    lang: string;
    scale: number;
    reduced?: boolean;
    /** Settings → Graphics; the phone's own if none is given. */
    graphics?: "low" | "medium" | "high";
  },
) {
  const phone = size.width < 1000;
  const context = await browser.newContext({
    viewport: size,
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: scale,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  await skipTour(page);
  await withReadingMusic(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  if (graphics)
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      graphics,
    );
  await page.clock.install();
  await openLobby(page);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  return { context, page };
}
