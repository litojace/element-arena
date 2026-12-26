import { expect, test } from "@playwright/test";
import {
  arenaViewport,
  PHONE_PVP_ZOOM,
} from "../../apps/client/src/arena-viewport";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";

// Practice shows as much of the court as a match does (owner, 25 Dec 2026, on
// an iPad: "chế độ luyện tập hiện tại zoom vào hơi sát"). At its old 1.65x the
// target stood under the skill buttons on a phone.
const SCREENS = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "iPad 11", width: 1194, height: 834 },
  { name: "iPad 13", width: 1376, height: 1032 },
];
for (const { name, width, height } of SCREENS)
  test(`practice has a match's view, its target clear of the controls, at ${name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await exposeBattleGame(page, "__practiceGame");
      const errors = await openHub(page);
      await page.evaluate(() => (window as any).__room("practice"));
      await openPlayPanel(page);
      await startPractice(page);
      await pushUntilBattle(page);
      /** The camera's zoom over a match's, once the scene runs. */
      const overMatch = async () => {
        const { zoom, w, h } = await page.evaluate(() => {
          const scene = (window as any).__practiceGame.scene.getScene("arena");
          return {
            zoom: scene.cameras.main.zoom,
            w: scene.scale.width,
            h: scene.scale.height,
          };
        });
        return zoom / (arenaViewport(w, h, true).zoomX * PHONE_PVP_ZOOM);
      };
      await expect.poll(overMatch).toBeCloseTo(1, 2);
      // The court it plays: the marsh as sent, with no pond painted.
      await expect(page.locator("#game")).toHaveAttribute(
        "data-ground",
        /tide-pools/,
      );
      // The target's body (a circle round its feet's spot, and its head
      // above) against each button, in page pixels.
      const covered = () =>
        page.evaluate(() => {
          const w = window as any;
          const view =
            w.__practiceGame.scene.getScene("arena").cameras.main.worldView;
          const c = document
            .querySelector("#game canvas")!
            .getBoundingClientRect();
          const scale = c.width / view.width;
          const target = w.__snap.players[1];
          const x = c.left + (target.x - view.x) * scale,
            y = c.top + (target.y - view.y) * scale;
          return [...document.querySelectorAll(".touch-buttons button")]
            .filter((b) => {
              const r = b.getBoundingClientRect();
              return (
                r.width > 0 &&
                r.left < x + 26 * scale &&
                r.right > x - 26 * scale &&
                r.top < y + 20 * scale &&
                r.bottom > y - 60 * scale
              );
            })
            .map((b) => (b as HTMLElement).outerHTML.slice(0, 80));
        });
      await expect.poll(covered).toEqual([]);
      await snap(page, info, `practice-view-${width}x${height}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
