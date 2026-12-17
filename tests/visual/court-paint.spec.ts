import { expect, test } from "@playwright/test";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  snap,
  startPractice,
} from "./helpers";

/**
 * The court is painted across frames (docs/match-preload.md, "The court is
 * painted across frames"). The first time a court showed, its floor and
 * every piece round it were painted and uploaded in one frame: 0.9 s frozen
 * on a fast machine, 3.6 s at a 4x CPU throttle, under the loading screen
 * and its bar (#1391's record). Now they are spread over frames, the
 * loading screen holds until all are in, and the court then shows.
 */
test("the court is painted across frames, behind the loading screen", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__paintGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("practice", {
      arena: "classic",
      character: "cindrake",
    }),
  );
  await openPlayPanel(page);
  await startPractice(page);
  // Every frame of the battle until its court shows: how many ground
  // pictures it has, and whether practice's loading cover is up.
  await page.evaluate(() => {
    const w = window as any;
    w.__frames = [] as { pictures: number; covered: boolean }[];
    const look = () => {
      const scene = w.__paintGame?.scene?.getScene("arena");
      if (document.body.classList.contains("battle-active") && scene?.floor) {
        w.__frames.push({
          pictures: scene.textures
            .getTextureKeys()
            .filter((k: string) => /^(arena-floor-|court-)/.test(k)).length,
          covered: !!document.querySelector(
            "#arena-overlay.is-practice-loading",
          ),
        });
        if (document.body.classList.contains("court-view")) return;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return document.body.classList.contains("court-view");
        }),
      { timeout: 60_000 },
    )
    .toBe(true);
  const frames: { pictures: number; covered: boolean }[] = await page.evaluate(
    () => (window as any).__frames,
  );
  // The Bamboo Dojo: floor, seven blocks, stands, apron, beyond, surround.
  expect(frames.at(-1)!.pictures).toBeGreaterThanOrEqual(12);
  // Spread over frames (a floor's painting and its upload each have one;
  // small pictures share), never all at once as on the court's first frame.
  const adding = frames.filter(
    (f, i) => i > 0 && f.pictures > frames[i - 1].pictures,
  );
  expect(adding.length).toBeGreaterThanOrEqual(3);
  for (let i = 1; i < frames.length; i++)
    expect(frames[i].pictures - frames[i - 1].pictures).toBeLessThan(12);
  // The cover held until the court showed.
  for (const f of frames.slice(0, -1)) expect(f.covered).toBe(true);
  await expect(page.locator("#arena-overlay.is-practice-loading")).toHaveCount(
    0,
    { timeout: 20_000 },
  );
  await snap(page, info, "court-painted-844x390");
});
