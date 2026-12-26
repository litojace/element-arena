import { describe, expect, it } from "vitest";
import {
  SPIRE_LANDMARK_BOX,
  STAIR_WIDTH,
  spireLandmarkArt,
  spireStair,
  spireWindows,
  type Point,
  type SpireWindow,
} from "../../apps/client/src/story/world/spire-landmark";
import { menuIcon } from "../../apps/client/src/menu-icons";

/** The shortest distance from point p to the window's box. */
function toBox([x, y]: Point, w: SpireWindow) {
  const dx = Math.max(w.x - w.w / 2 - x, 0, x - (w.x + w.w / 2));
  const dy = Math.max(w.foot - w.h - y, 0, y - w.foot);
  return Math.hypot(dx, dy);
}

describe("the Spire landmark (owner's pick C, 21 Dec 2026)", () => {
  it("keeps every stair run clear of every window and the door", () => {
    // The lead's review: the lowest run touched the right-hand window.
    const stair = spireStair();
    const clear = STAIR_WIDTH / 2 + 1;
    for (const w of spireWindows())
      for (let i = 0; i < stair.length - 1; i++) {
        const [a, b] = [stair[i], stair[i + 1]];
        for (let t = 0; t <= 1; t += 0.01) {
          const p: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          expect(
            toBox(p, w),
            `run ${i} near the window at ${w.x},${w.foot}`,
          ).toBeGreaterThanOrEqual(clear);
        }
      }
  });

  it("has a lit window in every bend and a door at the foot", () => {
    expect(spireWindows()).toHaveLength(spireStair().length - 1);
  });

  it("stays inside its box", () => {
    const { width, height } = SPIRE_LANDMARK_BOX;
    for (const [x, y] of spireStair()) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(height);
    }
  });

  it("draws colour only through tokens, never a hex", () => {
    const art = spireLandmarkArt("x");
    expect(art).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(art).toContain("var(--mode-spire)");
    // the gradient's id is the caller's, so two never clash
    expect(spireLandmarkArt("x", "a")).toContain('id="a-glow"');
  });

  it("PLAY's tile and the rooms list draw the same tower small", () => {
    const icon = menuIcon("spire");
    // its flag, and no arrow beside the tower any more
    expect(icon).toContain("M12 8V1.5l5 2-5 2");
    expect(icon).not.toContain("M20 18V6");
  });
});
