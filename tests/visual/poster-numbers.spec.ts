import { expect, test } from "@playwright/test";
import { openHub, skipTour, openPvpRanks } from "./helpers";

// Numbers in Poster line up. Anton has no tabular figures (its 1 is about a
// third narrower than its other digits, with or without tabular-nums), so
// numbers in columns or that change in place take Archivo's tabular
// figures (themes/poster/kit.css, "numbers"). The Ranks road's "From"
// column has 1,600 and 1,210 and 1,105: in Anton those were three widths.
// The top bar's coin balance is the exception (docs/ui-themes.md, "Numbers
// that line up"): it stands alone, in slanted Anton, and its box keeps one
// width whatever the number (poster-bare-hud.spec), so nothing beside it moves.
test("Poster: numbers in columns line up", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openHub(page);
  await page.evaluate(() => document.fonts.ready);
  // The coins in the header: Anton, in a box of one width.
  const coin = await page
    .locator("body.hub-active #account-coins .coin-chip b")
    .evaluate((b) => {
      const cs = getComputedStyle(b);
      return [
        cs.fontFamily.split(",")[0].replace(/"/g, ""),
        cs.fontVariantNumeric,
      ];
    });
  expect(coin[0]).toBe("Anton");

  await openPvpRanks(page);
  const from = page.locator(".rk-road .rk-from.ui-num");
  await expect(from.first()).toBeVisible();
  const cells = await from.evaluateAll((els) =>
    els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        text: el.textContent!.trim(),
        width: r.width,
        font: cs.fontFamily.split(",")[0].replace(/"/g, ""),
      };
    }),
  );
  const four = cells.filter((c) => /^\d,\d{3}$/.test(c.text));
  // The figures that differ (1 against 6, 4, 3, 2, 0) are all there.
  expect(four.map((c) => c.text)).toEqual(
    expect.arrayContaining(["1,600", "1,210", "1,105"]),
  );
  for (const c of cells) expect(c.font, c.text).toBe("Archivo");
  const widths = four.map((c) => c.width);
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5);
  // A right-aligned column: every number ends on the same line. (On a phone
  // the road's ratings stand side by side, so the board's are measured.)
  await page.click('.ranks-panel [data-ui-scope="everyone"]');
  const ratings = page.locator(".rk-list .rk-rating-cell.ui-num");
  await expect(ratings.nth(5)).toBeVisible();
  const rights = await ratings.evaluateAll((els) =>
    els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().right;
    }),
  );
  expect(Math.max(...rights) - Math.min(...rights)).toBeLessThan(0.5);
  expect(errors).toEqual([]);
});
