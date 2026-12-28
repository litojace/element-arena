/** What the night's rain left on a road by day: a small puddle with the sky in
 *  it, in a patch of damp earth that is wider than the water. */
import {
  css,
  mix,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { shoreOf } from "./shore";

export interface RainPuddle {
  x: number;
  y: number;
  /** Half the width of the water while it is full. */
  wide: number;
  /** Which way round it lies: no two look the same. */
  turned: number;
}
/** How flat it looks from a champion's height, and how far the damp goes. */
const FLAT = 0.2,
  DAMP = [1.5, 1.34, 1.18] as const;

/** `full`: 1 after the rain, less once the sun has been at it. */
export function drawRainPuddle(
  c: CanvasRenderingContext2D,
  { x, y, wide, turned }: RainPuddle,
  full: number,
) {
  const sized = (by: number) => ({
    ...{ x, y, rx: wide * by, ry: wide * by * FLAT },
  });
  c.save();
  // (Three thin layers: a soft edge.)
  c.fillStyle = css(VALE.soil, 0.17);
  for (const by of DAMP) c.fill(shoreOf(sized(by), 0, turned));
  const water = sized(full),
    shore = shoreOf(water, 0, turned);
  // Its lip, a little down to the water.
  c.fillStyle = css(VALE.soilDeep, 0.55);
  c.fill(shoreOf(water, wide * 0.045, turned));
  // Far off it has the low sky in it, by our feet the high one.
  const sky = c.createLinearGradient(0, y - water.ry, 0, y + water.ry);
  sky.addColorStop(0, css(mix(VALE.skyHigh, VALE.skyMid, 0.75)));
  sky.addColorStop(1, css(mix(VALE.skyHigh, VALE.skyMid, 0.12)));
  c.fillStyle = sky;
  c.fill(shore);
  c.clip(shore);
  // The far bank's shade on the water, and the light on the near edge.
  c.lineWidth = wide * 0.07;
  c.strokeStyle = css(VALE.soilDeep, 0.35);
  c.stroke(shoreOf({ ...water, y: y + wide * 0.02 }, 0, turned));
  c.lineWidth = wide * 0.035;
  c.strokeStyle = css(VALE.cloudLit, 0.7);
  c.stroke(shoreOf({ ...water, y: y - wide * 0.045 }, -wide * 0.05, turned));
  c.restore();
}
