import { describe, expect, it } from "vitest";
import { CLIPS, squareOn } from "../../scripts/site-clips/skin-clips";
import {
  pictureBands,
  sceneOf,
  standing,
  thumbCut,
} from "../../scripts/site-clips/thumb-cut";

// The recorder's stage at 1280x800 (scripts/site-clips/skins.spec.ts), and
// its canvas over the bottom band, 55 px wider on each side.
const STAGE = { x: 176, y: 84, width: 390, height: 702 },
  { top, bottom } = pictureBands(STAGE);
const BOXES = {
  stage: STAGE,
  canvas: { x: 121, y: 85, width: 500, height: STAGE.height - 2 - bottom },
  bands: { rest: 0, top, right: 0, bottom },
};
const PICTURE = squareOn(BOXES.stage);
const clip = (name: string) => CLIPS.find((c) => c.name === name)!;
/** The thumbnail's side, in the fighter's own units. */
const side = (c: (typeof CLIPS)[number]) =>
  (thumbCut(BOXES, c).side * PICTURE.width) / standing(BOXES, c).unit;

describe("the website's skin thumbnails", () => {
  it("lie inside their loop's picture", () => {
    for (const c of CLIPS) {
      const { x, y, side } = thumbCut(BOXES, c);
      expect(Math.min(x, y), c.name).toBeGreaterThanOrEqual(0);
      expect(Math.max(x, y) + side, c.name).toBeLessThanOrEqual(1);
    }
  });

  it("show a champion at one size, however far its stage zooms out", () => {
    const wide = clip("voltkit-nova-vanguard");
    expect(standing(BOXES, wide).unit).toBeLessThan(
      standing(BOXES, clip("voltkit")).unit,
    );
    for (const c of CLIPS)
      expect(side(c), c.name).toBeCloseTo(side(clip(c.champion)), 5);
  });
});

describe("the website's skin loops", () => {
  // Nova Vanguard's victory grew wider than its picture, and its blades'
  // tips were cut (26 Dec).
  it("hold the whole of every move and its scene", () => {
    for (const c of CLIPS)
      for (const action of c.actions) {
        const { x, y, unit } = standing(BOXES, c, action),
          { left, right, up, down } = sceneOf(c, action),
          name = `${c.name} ${action}`;
        expect(x - left * unit, name).toBeGreaterThanOrEqual(PICTURE.x);
        expect(y - up * unit, name).toBeGreaterThanOrEqual(PICTURE.y);
        expect(x + right * unit, name).toBeLessThanOrEqual(
          PICTURE.x + PICTURE.width,
        );
        expect(y + down * unit, name).toBeLessThanOrEqual(
          PICTURE.y + PICTURE.height,
        );
      }
  });
});
