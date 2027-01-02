import type { Page } from "@playwright/test";
import { showAskedCast } from "./cast";

/**
 * Open a page with nothing on it, no game around what the spec draws there, in
 * the cast the run asks for (cast.ts).
 *
 * The game's own page is no still background: behind whatever a spec puts on
 * it, its loading screen and front door go on moving, and CI's renderer, which
 * paints pages and canvases on one emulated GPU, draws them all before it
 * hands a canvas's pixels back. A comic's cast took 45 to 55 s to open in
 * front of them, and 9 s here (2 Jan 2027).
 */
export async function openEmptyPage(page: Page) {
  await page.route("**/empty-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="en" data-ui="poster"><body style="margin:0"></body></html>',
    }),
  );
  await page.goto("/empty-page");
  await showAskedCast(page);
}
