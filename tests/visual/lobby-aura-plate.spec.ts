import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";

// The Lobby's name plate never cuts a champion's aura (themes/poster/
// lobby.css, "Alone, a champion's aura is in sight whole"). The storm cloud
// under Wombolder reaches lowest of every aura under every champion
// (measured 23 Dec: 13 px of it lay behind the plate at 667x375, 36 px on a
// 13" iPad), so what clears the plate here clears it for them all. A fighter
// without an aura isn't lifted: its feet stay well on the den's rug.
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

/** Opens the Lobby on the champion, in this aura or in none. */
async function lobby(
  browser: Browser,
  size: (typeof SIZES)[number],
  aura: string | null,
) {
  const phone = size.width < 1000;
  const context = await browser.newContext({
    viewport: size,
    isMobile: phone,
    hasTouch: phone,
  });
  const page = await context.newPage();
  await shopServer(page, {
    owned: [AURA],
    raids: { cosmetics: [AURA] },
    cleared: [CHAMPION],
    loadout: { aura },
  });
  await page.addInitScript(
    (id) => localStorage.setItem("arena-featured-fighter", id),
    CHAMPION,
  );
  const errors = await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/);
  await settle(page);
  return { context, page, errors };
}

/** Where the stage's pieces stand, in page pixels. */
const places = (page: Page) =>
  page.evaluate(() => {
    const box = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect();
    const middle = (b: DOMRect) => (b.top + b.bottom) / 2;
    return {
      stage: box(".lobby-party").bottom,
      fighter: box("#lobby-fighter").bottom,
      height: box("#lobby-fighter").height,
      plate: box(".lobby-name h2").top,
      tags: box(".lobby-name-tags").bottom,
      play: box(".lobby-play").bottom,
      floor: middle(box("#lobby-fighter > .lobby-floor")),
      invite: middle(box("#lobby-invite .lobby-podium")),
    };
  });

for (const size of SIZES)
  test(`the name plate stands clear of the lowest aura (${size.width}x${size.height})`, async ({
    browser,
  }) => {
    const { context, page, errors } = await lobby(browser, size, AURA);
    try {
      const aura = await lowestDrawn(page);
      const at = await places(page);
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

for (const size of SIZES)
  test(`a fighter without an aura stands where the stage puts it (${size.width}x${size.height})`, async ({
    browser,
  }) => {
    const { context, page, errors } = await lobby(browser, size, null);
    try {
      const at = await places(page);
      const where = JSON.stringify(at);
      // Its frame ends at the row's bottom, its feet 6.9% of it higher.
      expect(Math.abs(at.fighter - at.stage), where).toBeLessThanOrEqual(1);
      expect(
        Math.abs(at.stage - at.floor - at.height * 0.0693),
        where,
      ).toBeLessThanOrEqual(3);
      expect(Math.abs(at.invite - at.floor), where).toBeLessThanOrEqual(2);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
