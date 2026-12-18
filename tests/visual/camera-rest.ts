import { expect, type Page } from "@playwright/test";

/**
 * Wait until a battle's camera has come to rest: its zoom and scroll, as
 * the scene set them (not rounded), are exactly what they were at the last
 * look, with at least two frames drawn in between.
 *
 * The follow camera eases toward its place a frame at a time, and a frame
 * counts for 100 ms at most (follow-camera.ts), so a renderer drawing a
 * frame every 150 ms takes half again as long to settle, CI's slowest far
 * longer. `cameras.main.worldView` is no measure of rest: Phaser rounds it
 * to whole world pixels, so it stops changing while the picture still
 * slides by parts of a pixel, and two pictures taken then and later differ
 * at every edge (the issue #1442: arenas.spec.ts compared a block's picture
 * in two rooms, the first taken with the zoom at 1.07999 of 1.08).
 *
 * `game`: the window's name for the battle's game (helpers.ts,
 * exposeBattleGame).
 */
export async function cameraAtRest(
  page: Page,
  game: string,
  { timeout = 60_000 } = {},
) {
  const look = () =>
    page.evaluate((game) => {
      const g = (window as any)[game],
        cam = g?.scene?.getScene("arena")?.cameras?.main;
      return cam
        ? {
            frame: g.loop.frame as number,
            view: [cam.zoomX, cam.zoomY, cam.scrollX, cam.scrollY].join(" "),
          }
        : undefined;
    }, game);
  let last = await look();
  await expect
    .poll(
      async () => {
        const now = await look();
        // Still easing, or no frame drawn since: look again from here.
        const moved = !now || !last || now.view !== last.view;
        if (moved) last = now;
        return !moved && now!.frame - last!.frame >= 2
          ? "at rest"
          : `zoom and scroll ${now?.view ?? "not there yet"}, frame ${now?.frame ?? "none"}`;
      },
      { timeout, intervals: [300], message: "the battle's camera rests" },
    )
    .toBe("at rest");
}
