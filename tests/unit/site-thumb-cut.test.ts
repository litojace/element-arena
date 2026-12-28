import { describe, expect, it } from "vitest";
import { SHOP_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  CLIPS,
  cutOf,
  ownCut,
  squareOn,
} from "../../scripts/site-clips/skin-clips";
import {
  sceneOf,
  standing,
  thumbCut,
} from "../../scripts/site-clips/thumb-cut";

// The recorder's stage at 1280x800 (scripts/site-clips/skins.spec.ts), and
// its canvas, 55 px wider on each side.
const BOXES = {
  stage: { x: 176, y: 84, width: 390, height: 702 },
  canvas: { x: 121, y: 85, width: 500, height: 550 },
};
const clip = (name: string) => CLIPS.find((c) => c.name === name)!;
/** The thumbnail's side on the stage, in CSS px. */
const side = (name: string) =>
  thumbCut(BOXES, clip(name)).side *
  squareOn(BOXES.stage, cutOf(clip(name))).width;

describe("the website's skin thumbnails", () => {
  it("lie inside their loop's picture", () => {
    for (const c of CLIPS) {
      const { x, y, side } = thumbCut(BOXES, c);
      expect(Math.min(x, y), c.name).toBeGreaterThanOrEqual(0);
      expect(Math.max(x, y) + side, c.name).toBeLessThanOrEqual(1);
    }
  });

  it("are the usual part of the champion's own cut where nothing zooms out", () => {
    expect(thumbCut(BOXES, clip("voltkit"))).toEqual({
      x: expect.closeTo(0.17, 5),
      y: expect.closeTo(0.153, 5),
      side: expect.closeTo(0.66, 5),
    });
  });

  // The stage draws the fighter at 0.78 for a move, and smaller for a scene
  // too wide for it: the room beside the fighter (156 of the canvas's units)
  // over the scene's half width and 2 of air, at 2.1 px a unit.
  it.each([
    ["voltkit-nova-vanguard", 146],
    ["voltkit-sky-pirates", 146],
  ])("keep the fighter's size in %s, whose stage zooms out", (name, half) => {
    const zoom = 156 / ((half + 2) * 2.1);
    expect(zoom).toBeLessThan(0.78);
    expect(side(name) / side("voltkit")).toBeCloseTo(zoom / 0.78, 5);
  });

  it("come from the champion's own cut, not a set's wider one", () => {
    for (const c of CLIPS.filter((c) => c.cut && c.section !== "collections")) {
      const own = squareOn(BOXES.stage, ownCut(c)).width;
      expect(side(c.name), c.name).toBeLessThanOrEqual(own * 0.66 + 1e-6);
    }
  });
});

describe("the website's skin loops", () => {
  // Nova Vanguard's victory grew wider than its picture, and its blades'
  // tips were cut (26 Dec).
  it("hold the whole of their look's own victory", () => {
    for (const c of CLIPS.filter((c) => c.item)) {
      const picture = squareOn(BOXES.stage, cutOf(c)),
        { x, unit } = standing(BOXES, c, true),
        half = sceneOf(c).half * SHOP_PREVIEW.scale * unit;
      expect(half, c.name).toBeGreaterThan(0);
      expect(x - half, c.name).toBeGreaterThanOrEqual(picture.x);
      expect(x + half, c.name).toBeLessThanOrEqual(picture.x + picture.width);
    }
  });
});
