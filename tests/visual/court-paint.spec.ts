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
  // pictures it has and waits for, and whether practice's loading cover is
  // up.
  await page.evaluate(() => {
    const w = window as any;
    w.__frames = [] as {
      pictures: number;
      pending: number;
      covered: boolean;
    }[];
    const look = () => {
      const scene = w.__paintGame?.scene?.getScene("arena");
      if (document.body.classList.contains("battle-active") && scene?.floor) {
        w.__frames.push({
          pending: scene.floorPending.size,
          pictures: scene.textures
            .getTextureKeys()
            .filter((k: string) => /^(arena-floor-|court-)/.test(k)).length,
          covered: !!document.querySelector(
            "#arena-overlay.is-practice-loading",
          ),
        });
        // The court's own frame is in the list: the test may read it now.
        if (document.body.classList.contains("court-view"))
          return void (w.__courtFrameSeen = true);
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  // Until the watcher above has listed the frame the court shows in, not
  // only until the court shows: the court comes up in the scene's part of a
  // frame, after the watcher's, so the list's last frame then is still the
  // one before, with the pictures warmed ahead and none of the court's
  // (4 of 12). Read then, it failed with "received 4": here the page was
  // caught at that moment in 13 of 16 runs, saved only by a frame that came
  // before the list was read, and on a CI runner none did (a try and its
  // retry, shard 24 of the run 50463086697, 19 Dec).
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return !!(window as any).__courtFrameSeen;
        }),
      { timeout: 60_000 },
    )
    .toBe(true);
  const frames: { pictures: number; pending: number; covered: boolean }[] =
    await page.evaluate(() => (window as any).__frames);
  // The Bamboo Dojo: floor, seven blocks, stands, apron, beyond, surround.
  expect(frames.at(-1)!.pictures).toBeGreaterThanOrEqual(12);
  // Never all in the frame that first asked for them: a picture is painted
  // in one frame and added in a later one, so the court waits two frames
  // at least with pictures pending (on main it never waited: painted,
  // uploaded and shown in its first frame).
  expect(frames.filter((f) => f.pending > 0).length).toBeGreaterThanOrEqual(2);
  // The cover held until the court showed.
  for (const f of frames.slice(0, -1)) expect(f.covered).toBe(true);
  await expect(page.locator("#arena-overlay.is-practice-loading")).toHaveCount(
    0,
    { timeout: 20_000 },
  );
  await snap(page, info, "court-painted-844x390");
});
