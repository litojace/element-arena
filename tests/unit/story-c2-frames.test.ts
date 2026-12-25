import { describe, expect, it } from "vitest";
import { comicById } from "../../apps/client/src/story/comic/comics";
import {
  cameraOf,
  throughCamera,
  wayAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type { CameraShot } from "../../apps/client/src/story/comic/comic-types";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

/** A page's width over its height, measured on phones, tablets and desktops
 *  (1920x1080, 667x375, 640x360, 568x320, 932x430, 844x390, 800x360). */
const SHAPES = [2.43, 2.57, 2.62, 2.79, 2.98, 3.1, 3.31];
/** How far the camera is along its way (story.css, sc-camera):
 *  cubic-bezier(0.3, 0, 0.3, 1). */
const cameraEase = (k: number) => {
  let u = 0;
  while (u < 1 && 0.9 * u * (1 - u) + u ** 3 < k) u += 0.001;
  return 3 * (1 - u) * u ** 2 + u ** 3;
};
const panelOf = (comic: string, page: string) =>
  comicById(comic)!.pages.find(({ id }) => id === page)!.panels[0]!;

// Tidefin stood half out of the shot for the page's first 2.6 s (25 Dec).
describe("the broken road: everybody whole in the shot", () => {
  const panel = panelOf("ch2.practice", "the-road");
  /** How far each reaches to a side of its spot, tail and all, in its own
   *  heights (measured on the page). */
  const REACH = 0.57;
  const { from, to, ms } = cameraOf(panel);
  const shotAt = (at: number): CameraShot => {
    const k = cameraEase(Math.min(1, at / ms));
    return {
      x: from.x + (to.x - from.x) * k,
      y: from.y + (to.y - from.y) * k,
      zoom: from.zoom + (to.zoom - from.zoom) * k,
    };
  };

  it.each(SHAPES)("on a page %f as wide as high", (shape) => {
    const size = { width: 100 * shape, height: 100 };
    for (let at = 0; at <= panel.ms; at += 100)
      for (const actor of panel.actors!) {
        const x = ((actor.spot.x + wayAt(actor, at).x) / 100) * size.width;
        const reach = actor.who === "tidefin" ? REACH * actor.spot.height : 0;
        const left = throughCamera({ x: x - reach, y: 0 }, size, shotAt(at)).x;
        const right = throughCamera({ x, y: 0 }, size, shotAt(at)).x;
        const where = `${actor.who} at ${at} ms`;
        expect(left, where).toBeGreaterThan(0);
        expect(right, where).toBeLessThan(0.96 * size.width);
      }
  });
});

// The shot's side cut the idol's second eye in half on a small phone (25 Dec).
describe("the bottle: the idol's second eye is in the shot or outside it", () => {
  /** Where shallows-idol-steps.webp has it: its left and right edge, as
   *  parts of the picture's width. */
  const EYE = [1893 / 2880, 1928 / 2880] as const;
  const { to } = cameraOf(panelOf("ch2.ending", "bottle"));

  it.each(SHAPES)("on a page %f as wide as high", (shape) => {
    const size = { width: FRAME.h * shape, height: FRAME.h };
    const [left, right] = EYE.map(
      (x) =>
        throughCamera(
          { x: (x - 0.5) * FRAME.w + size.width / 2, y: 0 },
          size,
          to,
        ).x,
    ) as [number, number];
    const shown = (size.width - left) / (right - left);
    expect(shown < 0.05 || shown > 0.8, `${shown} of it shows`).toBe(true);
  });
});
