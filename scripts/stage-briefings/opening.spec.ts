/**
 * How long a briefing's pictures take from the page showing: the place, then
 * the cast; the first time in the page (cold), and whether the ready button
 * waited.
 */
import { test } from "@playwright/test";
import { BRIEFINGS, openBriefing } from "./briefings";

for (const name of ["wave", "keeper", "spire"])
  test(`${name} opening`, async ({ browser }) => {
    const { page } = await openBriefing(
      browser,
      BRIEFINGS.find((b) => b.name === name)!,
      { name: "844x390", width: 844, height: 390, phone: true },
      "vi",
      {
        ready: (page) =>
          page.addInitScript(() => {
            const seen: Record<string, number> = {};
            (window as any).__opening = seen;
            const marks = {
              page: ".bf",
              place: ".bf-comic.is-placed",
              cast: ".bf-comic.is-drawn",
              ready: "#raid-instructions:not([disabled])",
            };
            const look = () => {
              for (const [mark, selector] of Object.entries(marks))
                if (!(mark in seen) && document.querySelector(selector))
                  seen[mark] = Math.round(performance.now());
              requestAnimationFrame(look);
            };
            look();
          }),
      },
    );
    await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => (window as any).__opening);
    const from = (mark: string) => `${mark} +${seen[mark] - seen.page} ms`;
    console.log("OPENING", name, from("place"), from("cast"), from("ready"));
    await page.close();
  });
