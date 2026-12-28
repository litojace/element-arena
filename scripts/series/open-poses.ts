/** The poses of the sheets in a page: opened once, then asked for one pose at
 *  a time, as its picture or as how it is built. */
import type { Page } from "playwright";
import { FONT_URLS } from "./open-film";
import { moduleUrl } from "./page";
import type { Shown } from "./pose-page";

export async function openPoses(page: Page) {
  const poses = await page.evaluateHandle(
    async ([url, fonts]) =>
      ((await import(url)) as typeof import("./pose-page")).openPosePage(fonts),
    [moduleUrl("scripts/series/pose-page.ts"), FONT_URLS] as const,
  );
  return {
    /** Its picture, as a data URL. */
    picture: (shown: Shown) =>
      poses.evaluate((it, shown) => it.picture(shown), shown),
    build: (shown: Shown) =>
      poses.evaluate((it, shown) => it.build(shown), shown),
  };
}
