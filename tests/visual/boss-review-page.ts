import type { Page } from "@playwright/test";
import { showAskedCast } from "./cast";

/**
 * Open a page with all seven raid bosses in it, no game around them
 * (harness/boss-review.ts), in the cast the run asks for (cast.ts), its clock
 * stopped: a spec draws each frame itself. Returns the page's errors, which
 * fill up as it goes; `requests` collects what it fetches.
 */
export async function openBossReview(page: Page, requests: string[] = []) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => requests.push(r.url()));
  await page.route("**/boss-review-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0"></body>',
    }),
  );
  await page.goto("/boss-review-page");
  await showAskedCast(page);
  await page.evaluate(async () => {
    const { reviewBosses } = await import("/boss-review.ts" as string);
    const w = window as any;
    w.__bossReview = reviewBosses(true);
    await w.__bossReview.loaded;
    w.__bossReview.game.loop.sleep();
  });
  return errors;
}
