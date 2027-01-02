import { expect, test } from "@playwright/test";
import { openHub, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// The fighter's name plate and the tags under it stand on the fighter's
// axis, the midpoint of the ‹ › arrows (owner, 10 Dec: "panel name với
// thuộc tính ở dưới name ... chưa nằm ở giữa tướng và hai nút < >"). The
// tag row (element, rank, a win streak) is wider than the track between the
// arrows on a phone; it used to grow that track's column to the right only,
// so the name and the tags stood up to 30 px off the axis. Now the arrows
// flank the name and the tags run under it, centred, clear of the arrows.
// Measured with the longest row: a 3-win streak, in Spanish and Vietnamese
// too ("ĐIỆN · CHƯA XẾP HẠNG · CHUỖI 3").
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900, island: false },
];

for (const lang of ["en", "es", "vi"])
  for (const size of SIZES)
    test(`the name plate and its tags stand on the fighter's axis (${lang}, ${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript((lang) => {
          localStorage.setItem("ea-locale", lang);
          // No title worn: the Spire's floor and the win streak stand there.
          (window as any).__accountPatch = { title: null, titleColor: null };
          (window as any).__economyPatch = { pvpStreak: { now: 3, best: 3 } };
        }, lang);
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        await expect(page.locator("#lobby-streak-chip")).toBeVisible();
        await settle(page);
        const m = await page.evaluate(() => {
          const r = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          const mid = (b: DOMRect) => (b.left + b.right) / 2;
          const midY = (b: DOMRect) => (b.top + b.bottom) / 2;
          const steps = Array.from(
            document.querySelectorAll(".lobby-step"),
            (e) => e.getBoundingClientRect(),
          );
          const name = r(".lobby-name h2"),
            tags = r(".lobby-name-tags"),
            play = r(".lobby-play");
          const apart = (a: DOMRect, b: DOMRect) =>
            a.right <= b.left ||
            b.right <= a.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top;
          return {
            axis: (steps[0].left + steps[1].right) / 2,
            fighter: mid(r("#lobby-fighter")),
            name: mid(name),
            tags: mid(tags),
            // The arrows beside the plate, at its height.
            arrowRows: steps.map((s) => midY(s) - midY(name)),
            clear: steps.every((s) => apart(s, tags) && apart(s, name)),
            clearOfPlay: apart(tags, play) && apart(name, play),
          };
        });
        await snap(
          page,
          info,
          `nameplate-${lang}-${size.width}x${size.height}${size.island ? "-island" : ""}`,
        );
        const where = JSON.stringify(m);
        expect(Math.abs(m.fighter - m.axis), where).toBeLessThanOrEqual(2);
        expect(Math.abs(m.name - m.axis), where).toBeLessThanOrEqual(2);
        expect(Math.abs(m.tags - m.axis), where).toBeLessThanOrEqual(2);
        for (const off of m.arrowRows)
          expect(Math.abs(off), where).toBeLessThanOrEqual(2);
        expect(m.clear, where).toBe(true);
        expect(m.clearOfPlay, where).toBe(true);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
