import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";

// The Lobby's name plate never cuts a champion's aura (themes/poster/
// lobby.css, "Alone, a champion's aura is in sight whole"). The storm cloud
// under Wombolder reaches lowest of every aura under every champion
// (measured 23 Dec: 13 px of it lay behind the plate at 667x375, 36 px on a
// 13" iPad), so what clears the plate here clears it for them all.
const AURA = "spark-aura";
const CHAMPION = "wombolder";
const SIZES = [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
  { width: 852, height: 393 },
  { width: 1180, height: 820 },
  { width: 1366, height: 1024 },
];
/** Looks at the canvas while the cloud bobs, and how long between two. */
const LOOKS = 12;
const EVERY_MS = 120;

/** The lowest solid pixel row the fighter's canvas draws, in page pixels. */
const lowestDrawn = (page: Page) =>
  page.evaluate(
    async ({ looks, every }) => {
      const rig = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter-art > canvas",
      )!;
      const copy = document.createElement("canvas");
      copy.width = rig.width;
      copy.height = rig.height;
      const ctx = copy.getContext("2d", { willReadFrequently: true })!;
      const half = Math.floor(copy.height / 2);
      let lowest = 0;
      for (let n = 0; n < looks; n++) {
        await new Promise((done) => setTimeout(done, every));
        ctx.clearRect(0, 0, copy.width, copy.height);
        ctx.drawImage(rig, 0, 0);
        const { data } = ctx.getImageData(0, half, copy.width, half);
        for (let i = data.length - 1; i > 0; i -= 4)
          if (data[i] > 200) {
            const row = half + Math.floor((i - 3) / 4 / copy.width);
            lowest = Math.max(lowest, row + 1);
            break;
          }
      }
      const box = rig.getBoundingClientRect();
      return box.top + (lowest / copy.height) * box.height;
    },
    { looks: LOOKS, every: EVERY_MS },
  );

for (const size of SIZES)
  test(`the name plate stands clear of the lowest aura (${size.width}x${size.height})`, async ({
    browser,
  }) => {
    const phone = size.width < 1000;
    const context = await browser.newContext({
      viewport: size,
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, {
        owned: [AURA],
        raids: { cosmetics: [AURA] },
        cleared: [CHAMPION],
        loadout: { aura: AURA },
      });
      await page.addInitScript(
        (id) => localStorage.setItem("arena-featured-fighter", id),
        CHAMPION,
      );
      const errors = await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/);
      await settle(page);
      const aura = await lowestDrawn(page);
      const at = await page.evaluate(() => {
        const box = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const middle = (b: DOMRect) => (b.top + b.bottom) / 2;
        return {
          fighter: box("#lobby-fighter").bottom,
          plate: box(".lobby-name h2").top,
          tags: box(".lobby-name-tags").bottom,
          play: box(".lobby-play").bottom,
          floor: middle(box("#lobby-fighter > .lobby-floor")),
          invite: middle(box("#lobby-invite .lobby-podium")),
        };
      });
      const where = JSON.stringify({ aura, ...at });
      // The aura is really there: it reaches below the fighter's frame.
      expect(aura, where).toBeGreaterThan(at.fighter);
      expect(aura, where).toBeLessThanOrEqual(at.plate);
      expect(at.tags, where).toBeLessThanOrEqual(at.play + 1);
      // The INVITE stands on the fighter's floor, lifted as much.
      expect(Math.abs(at.invite - at.floor), where).toBeLessThanOrEqual(2);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
