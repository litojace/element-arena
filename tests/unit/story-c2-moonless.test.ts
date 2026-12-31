import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { cameraOf } from "../../apps/client/src/story/comic/comic-timing";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

// On a wide phone the note's page opened with the moon's edge in its corner,
// gone again as the camera came nearer (25 Dec).
describe("the note's page has no moon", () => {
  /** Where scripts/comic-blender/shallows_moon.py hangs it: its middle and half its width. */
  const MOON = { x: 0.335 * FRAME.w, r: 45 };
  /** A 21:9 phone's panel, the widest: what it shows to each side. */
  const HALF = (3.3 * FRAME.h) / 2;
  const NOTE = "shallows-idol-note";
  const panels = COMICS.flatMap(({ pages }) =>
    pages.flatMap((page) => page.panels),
  ).filter(({ backdrop }) => backdrop === NOTE);
  const { x, w } = BACKDROPS[NOTE].layers.far![0]!.box!;
  const middle = FRAME.w / 2;

  it("is on a page", () => expect(panels).not.toHaveLength(0));
  it.each(panels.flatMap((p) => [cameraOf(p).from, cameraOf(p).to]))(
    "with the camera at %o",
    (shot) => {
      expect(shot.x).toBe(0);
      const seen = HALF / shot.zoom;
      const moonEnds = x + ((MOON.x + MOON.r) * w) / FRAME.w;
      expect(moonEnds).toBeLessThan(middle - seen);
      expect(x + w).toBeGreaterThan(middle + seen);
    },
  );
});
