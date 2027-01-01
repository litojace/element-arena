/**
 * What the comic and the Plaza films share: options, the steps of the page's
 * stopped clock, a frame's picture, and the numbers of the rigs in it.
 */
import type { Browser, Page } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Frame } from "./feet";

const env = process.env,
  HERE = resolve(fileURLToPath(new URL(".", import.meta.url)));
export const FPS = Number(env.FPS ?? 60);
export const OUT = resolve(env.OUT ?? "walk-films");
export const NAME = env.NAME ?? "walk";
export const VIEW = { width: 844, height: 390 };
/** Filmed from this second for so many. */
export const FROM = Number(env.FROM ?? 0);
export const SECONDS = Number(env.SECONDS ?? 4);
export const list = (value: string | undefined) =>
  (value ?? "").split(",").filter(Boolean);

export const phone = (browser: Browser) =>
  browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: Number(env.SCALE ?? 2),
    isMobile: true,
    hasTouch: true,
    // The game's own switch: tests/visual/harness/motion-asked.ts.
    reducedMotion: env.MOTION === "reduced" ? "reduce" : "no-preference",
  });

/** How long the clock goes for frame `f`: whole milliseconds that keep to the
 *  frames' own times (Playwright's clock takes no others). */
export const stepOf = (f: number) =>
  Math.round(((f + 1) * 1000) / FPS) - Math.round((f * 1000) / FPS);

/** Films `page`: `each` moves it one frame on. */
export async function film(
  page: Page,
  name: string,
  each: (frame: number) => Promise<void>,
) {
  const folder = join(OUT, `${name}-frames`);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const first = Math.round(FROM * FPS),
    last = first + Math.round(SECONDS * FPS);
  for (let f = 0; f < last; f++) {
    await each(f);
    if (f >= first)
      await page.screenshot({
        path: join(folder, `${String(f - first).padStart(4, "0")}.jpg`),
        animations: "allow",
        type: "jpeg",
        quality: 93,
      });
  }
}

/** Keeps what every battle rig in the page draws (feet.ts). */
export const watch = (page: Page) =>
  page.evaluate(async (feet) => {
    const m = await import(/* @vite-ignore */ feet);
    const w = window as any;
    w.__walked = new Map();
    m.watchRigs((rig: object, frame: unknown) => {
      const key = w.__walked.get(rig) ?? [];
      key.push(frame);
      w.__walked.set(rig, key);
    });
  }, `/@fs${HERE}/feet.ts`);

export async function keepNumbers(page: Page, name: string) {
  const rigs: Frame[][] = await page.evaluate(() => [
    ...(window as any).__walked.values(),
  ]);
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(rigs));
}
