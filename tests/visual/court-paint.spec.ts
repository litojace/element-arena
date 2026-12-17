import { expect, test, type Page } from "@playwright/test";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  snap,
  startPractice,
} from "./helpers";

/**
 * The court is painted off the frame (docs/match-preload.md, "The court is
 * painted off the frame"). The first time a court showed, its floor and the
 * pieces round it were painted and uploaded in one frame on the page: 0.9 s
 * frozen on a fast machine, 3.6 s at a 4x CPU throttle, under the Reveal
 * and its loading bar (#1391's record). Now a worker paints them, the
 * loading screen waits for them, and the court shows once all are in.
 */

/** Hold requests matching `pattern` until the returned release is called. */
async function hold(page: Page, pattern: RegExp) {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(pattern, async (route) => {
    await held;
    await route.continue();
  });
  return release;
}

const arenaScene = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__paintGame?.scene?.getScene("arena");
    if (!s?.floor) return undefined;
    const source = (key: string) => {
      if (!s.textures.exists(key)) return "none";
      const image = s.textures.get(key).getSourceImage();
      return image instanceof ImageBitmap
        ? "bitmap"
        : image instanceof HTMLCanvasElement
          ? "canvas"
          : "other";
    };
    return {
      shown: s.floorArena as string,
      pending: s.floorPending.size as number,
      floor: source("arena-floor-court-classic"),
      surround: source("court-surround-classic"),
      stands: source("court-stands-classic"),
      block: source("court-block-classic-0"),
      loading: !!document.querySelector("#arena-overlay.is-practice-loading"),
    };
  });

test("the court is painted in a worker, and the loading screen waits for it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__paintGame");
  // The painter can't start until released: the court waits for it.
  const release = await hold(page, /court-paint\/paint\.worker/);
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("practice", {
      arena: "classic",
      character: "cindrake",
    }),
  );
  await openPlayPanel(page);
  await startPractice(page);
  // Into the battle (not pushUntilBattle, which waits for the court).
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return document.body.classList.contains("battle-active");
        }),
      { timeout: 60_000 },
    )
    .toBe(true);
  await expect.poll(() => arenaScene(page), { timeout: 30_000 }).toBeTruthy();
  await page.waitForTimeout(1500);
  // Asked for, not painted on the page meanwhile, and the cover stays.
  const waiting = (await arenaScene(page))!;
  expect(waiting.shown).toBe("");
  expect(waiting.pending).toBeGreaterThan(0);
  expect(waiting.floor).toBe("none");
  expect(waiting.loading).toBe(true);
  release();
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return (await arenaScene(page))?.shown;
      },
      { timeout: 30_000 },
    )
    .toBe("court-classic");
  const shown = (await arenaScene(page))!;
  expect(shown.pending).toBe(0);
  // Every picture came from the worker.
  expect(shown.floor).toBe("bitmap");
  expect(shown.surround).toBe("bitmap");
  expect(shown.stands).toBe("bitmap");
  expect(shown.block).toBe("bitmap");
  await expect
    .poll(async () => (await arenaScene(page))?.loading, { timeout: 20_000 })
    .toBe(false);
  await snap(page, info, "court-painted-844x390");
});
