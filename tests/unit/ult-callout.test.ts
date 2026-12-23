import { describe, expect, it } from "vitest";
import { calloutPlace } from "../../apps/client/src/battle/ult-callout";

// The ultimate's name as HTML over the plates (battle/ult-callout.ts): the
// plates' own world-to-page conversion, kept inside the view.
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

  it("sits where a plate over the same world point sits, at the camera's scale", () => {
    // 50 world px right of and 30 above the camera's middle.
    const at = calloutPlace(1050, 470, 20, view, stage);
    expect(at.left).toBe(((1050 - 1000) * 2 + 400) * 1.5);
    expect(at.top).toBe(((470 - 500) * 2 + 225) * 1.5);
    expect(at.scale).toBe(3);
  });

  it("moves in from the view's edge so the name and its band stay whole", () => {
    // The view shows world x 800–1200; the name reaches 100 + 28 each side.
    const at = calloutPlace(1190, 470, 100, view, stage);
    expect(at.left).toBe(((1200 - 128 - 1000) * 2 + 400) * 1.5);
    const left = calloutPlace(790, 470, 100, view, stage);
    expect(left.left).toBe(((800 + 128 - 1000) * 2 + 400) * 1.5);
  });
});
