/** What the night's rain left on a road by day: a small puddle with the sky in
 *  it, in a patch of damp earth that is wider than the water. */
import {
  css,
  mix,
  valueNoise,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import type { Placed } from "../engine/stage";
import { shoreOf, type Water } from "./shore";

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

/** Its far edge has the far trees in it, their tops toward us. */
function treesIn(
  c: CanvasRenderingContext2D,
  { x, y, rx, ry }: Water,
  seed: number,
) {
  c.beginPath();
  c.moveTo(x - rx * 1.2, y - ry * 1.4);
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const at = (i / steps) * 2 - 1;
    c.lineTo(
      x + at * rx * 1.2,
      y + ry * (valueNoise(at * 9 + seed * 5, seed, 3) * 1.3 - 0.95),
    );
  }
  c.lineTo(x + rx * 1.2, y - ry * 1.4);
  c.closePath();
  c.fillStyle = css(mix(VALE.pine, VALE.skyMid, 0.3), 0.6);
  c.fill();
}
/** What stands on the road by a puddle, as the puddle has it: a few soft
 *  colors, each so high `up` over its foot, half so `wide` and half so `high`. */
export interface ByPuddle {
  x: number;
  y: number;
  colors: readonly {
    color: string;
    up: number;
    wide: number;
    high: number;
  }[];
}
/** Each one's body and head, with much of the sky's gray in them: a puddle in
 *  somebody's own bright color reads as something spilled. */
const COLORS: Partial<Record<Placed["id"], readonly [string, string]>> = {
  voltkit: ["#a9a288", "#b3ab8d"],
  pyranda: ["#a87a6c", "#b07f6f"],
  mossloth: ["#8f8b80", "#99958a"],
};
export const byPuddle = ({ id, x, y, tall }: Placed): ByPuddle => {
  const [body, head] = COLORS[id] ?? [];
  if (!body || !head) throw new Error(`No puddle has ${id}'s colors yet`);
  return {
    ...{ x, y },
    colors: [
      { color: body, up: 0.24 * tall, wide: 0.19 * tall, high: 0.25 * tall },
      { color: head, up: 0.66 * tall, wide: 0.31 * tall, high: 0.27 * tall },
    ],
  };
};
/** It is in the water upside down, from its own foot. */
function standsIn(c: CanvasRenderingContext2D, { x, y, colors }: ByPuddle) {
  c.globalAlpha = 0.6;
  for (const { color, up, wide, high } of colors) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y + up, wide, high, 0, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}
/** `full`: 1 after the rain, less once the sun has been at it; `about`:
 *  what stands there, by whichever puddle, the nearest last. */
export function drawRainPuddle(
  c: CanvasRenderingContext2D,
  { x, y, wide, turned }: RainPuddle,
  full: number,
  about: readonly ByPuddle[] = [],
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
  treesIn(c, water, turned);
  for (const it of about) if (it.y < y) standsIn(c, it);
  // The far bank's shade on the water, and the light on the near edge.
  c.lineWidth = wide * 0.07;
  c.strokeStyle = css(VALE.soilDeep, 0.35);
  c.stroke(shoreOf({ ...water, y: y + wide * 0.02 }, 0, turned));
  c.lineWidth = wide * 0.035;
  c.strokeStyle = css(VALE.cloudLit, 0.7);
  c.stroke(shoreOf({ ...water, y: y - wide * 0.045 }, -wide * 0.05, turned));
  c.restore();
}
