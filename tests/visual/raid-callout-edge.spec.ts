import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid";

/*
 * The line under the boss bar (what to do now) reads on every boss's floor:
 * its gold letters stand in 2 px of ink, whole on every side. They had only a
 * soft shade: too little on five of the seven floors at 667x375, and least of
 * all on Prismell's pale marble.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
];
const DPR = 2;
/** How far the outline reaches past a letter, in CSS px. */
const OUTLINE = 2;

/**
 * The share of the pixels round the letters (within the outline's 2 px) that
 * the letters read against at 4.5:1 (WCAG AA), from the page as drawn; and
 * the same past the line's two ends, where its box could cut the outline.
 */
async function readable(page: Page) {
  const line = page.locator("#raid-hud .raid-callout");
  // The words' own box, not the line's: gold art on the court isn't a letter.
  const clip = await line.evaluate((el, room) => {
    const words = document.createRange();
    words.selectNodeContents(el);
    const r = words.getBoundingClientRect();
    return {
      x: r.x - room,
      y: r.y - room,
      width: r.width + 2 * room,
      height: r.height + 2 * room,
    };
  }, OUTLINE);
  const shot = await page.screenshot({ clip });
  return line.evaluate(
    async (el, { png, dpr }) => {
      const img = await createImageBitmap(await (await fetch(png)).blob());
      const canvas = new OffscreenCanvas(img.width, img.height);
      const c = canvas.getContext("2d")!;
      c.fillStyle = getComputedStyle(el).color;
      c.fillRect(0, 0, 1, 1);
      const gold = Array.from(c.getImageData(0, 0, 1, 1).data);
      c.drawImage(img, 0, 0);
      const { data, width, height } = c.getImageData(
        0,
        0,
        img.width,
        img.height,
      );
      const light = (i: number, from: ArrayLike<number>) => {
        const f = (v: number) =>
          v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        return (
          0.2126 * f(from[i] / 255) +
          0.7152 * f(from[i + 1] / 255) +
          0.0722 * f(from[i + 2] / 255)
        );
      };
      const letter = new Uint8Array(width * height);
      let letters = 0,
        first = width,
        last = 0;
      for (let i = 0; i < letter.length; i++) {
        const off = [0, 1, 2].map((k) => Math.abs(data[i * 4 + k] - gold[k]));
        if (Math.max(...off) >= 24) continue;
        letter[i] = 1;
        letters++;
        first = Math.min(first, i % width);
        last = Math.max(last, i % width);
      }
      // The outline itself: past a letter's soft edge, inside its 2 px.
      const near = (x: number, y: number, r: number) => {
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            const at = [x + dx, y + dy];
            if (at[0] < 0 || at[1] < 0 || at[0] >= width || at[1] >= height)
              continue;
            if (letter[at[1] * width + at[0]]) return true;
          }
        return false;
      };
      const all = { ring: 0, good: 0 },
        ends = { ring: 0, good: 0 };
      const top = light(0, gold);
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          if (near(x, y, dpr / 2) || !near(x, y, dpr)) continue;
          const reads =
            (top + 0.05) / (light((y * width + x) * 4, data) + 0.05) >= 4.5;
          for (const part of x < first || x > last ? [all, ends] : [all]) {
            part.ring++;
            if (reads) part.good++;
          }
        }
      const share = (part: typeof all) => part.good / Math.max(1, part.ring);
      return { letters, share: share(all), ends: share(ends) };
    },
    { png: `data:image/png;base64,${shot.toString("base64")}`, dpr: DPR },
  );
}

for (const size of SIZES)
  test(`the line under the boss bar reads on every floor (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(420_000);
    for (const boss of RAID_BOSS_ORDER) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: DPR,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        const errors = await openHub(page);
        await page.evaluate(
          (boss) => (window as any).__room("raid", { boss }),
          boss,
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        await page.evaluate(() => {
          const w = window as any;
          w.__snap.phase = "playing";
          w.__snap.raid.warnings = [];
          w.__push();
        });
        await expect(page.locator("#raid-hud .raid-callout")).not.toBeEmpty();
        try {
          const seen = await readable(page);
          expect
            .soft(seen.letters, `${boss}: gold letters`)
            .toBeGreaterThan(300);
          expect
            .soft(seen.share, `${boss}: ink round the letters`)
            .toBeGreaterThan(0.95);
          expect
            .soft(seen.ends, `${boss}: ink past the line's ends`)
            .toBeGreaterThan(0.95);
        } finally {
          await snap(page, info, `raid-callout-${size.name}-${boss}`);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });
