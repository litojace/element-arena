import { describe, expect, it } from "vitest";
import { calloutPlace } from "../../apps/client/src/battle/ult-callout";

// The ultimate's name as HTML over the plates (battle/ult-callout.ts): the
// plates' own world-to-page conversion, kept inside the view and under the
// score.
describe("the ultimate's name on the page", () => {
  // An 800×450 canvas at 1.5 CSS px per px, the camera at (1000, 500), 2×.
  const view = {
    x: 1000,
    y: 500,
    zoomX: 2,
    zoomY: 2,
    fighterX: 1,
    fighterY: 1,
  };
  const stage = { width: 800, height: 450, zoom: 1.5 };
  const size = { width: 200, height: 60 };

  it("sits where a plate over the same world point sits, at the camera's scale", () => {
    // 50 world px right of and 30 above the camera's middle.
    const at = calloutPlace(1050, 470, size, view, stage);
    expect(at.left).toBe(((1050 - 1000) * 2 + 400) * 1.5);
    expect(at.top).toBe(((470 - 500) * 2 + 225) * 1.5);
    expect(at.scale).toBe(3);
  });

  it("moves in from the view's edge so the name and its ornaments stay whole", () => {
    // The view shows world x 800–1200; the name reaches 100 each side.
    const at = calloutPlace(1190, 470, size, view, stage);
    expect(at.left).toBe(((1200 - 100 - 1000) * 2 + 400) * 1.5);
    const left = calloutPlace(790, 470, size, view, stage);
    expect(left.left).toBe(((800 + 100 - 1000) * 2 + 400) * 1.5);
  });

  it("drops under the score when the camera brings it up there", () => {
    const score = { left: 500, right: 700, top: 0, bottom: 80 };
    const under = calloutPlace(1000, 400, size, view, stage, [score]);
    expect(under.top - (size.height * under.scale) / 2).toBeGreaterThan(80);
    // Beside the score it may stay as high as it is.
    const aside = { ...score, left: 0, right: 200 };
    expect(calloutPlace(1000, 400, size, view, stage, [aside]).top).toBe(
      ((400 - 500) * 2 + 225) * 1.5,
    );
  });

  it("slides under the score as the camera moves, and never jumps", () => {
    const score = { left: 500, right: 700, top: 0, bottom: 80 };
    let last: number | null = null;
    for (let x = 1000; x > 800; x--) {
      const { top } = calloutPlace(x, 400, size, view, stage, [score]);
      // 1 world px is 3 CSS px across here; twice that down at most.
      if (last !== null) expect(Math.abs(top - last)).toBeLessThanOrEqual(6.01);
      last = top;
    }
  });
});
