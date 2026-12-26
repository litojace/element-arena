import { describe, expect, it } from "vitest";
import { toPage, toWorld } from "../../apps/client/src/battle/ult-callout";

// The ultimate's name keeps its caster's place on the court while the plate
// it follows is hidden: the plates' own world-to-page conversion, both ways.
describe("the court's points on the page", () => {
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

  it("are where a plate over the same point sits, and come back the same", () => {
    // 50 world px right of and 30 above the camera's middle.
    const at = toPage(1050, 470, view, stage);
    expect(at).toEqual({
      x: ((1050 - 1000) * 2 + 400) * 1.5,
      y: ((470 - 500) * 2 + 225) * 1.5,
    });
    expect(toWorld(at.x, at.y, view, stage)).toEqual({ x: 1050, y: 470 });
  });
});
