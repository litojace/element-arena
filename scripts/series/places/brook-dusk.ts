/**
 * The sun goes down at the brook: behind the hills, and its colors out of the
 * sky after it. The hour's own light is the scene's; these are the colors it
 * falls on. `gone` is how far the evening is over, 0 to 1.
 */
import {
  blob,
  css,
  hex,
  mix,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { put, type Picture } from "../engine/paint";
import { clamp, ease } from "../engine/time";
import { painting } from "./land";
import { EYE_LINE, LAND } from "./woods-ground";

/** How far down it goes: all of it is behind the hills' foot then. */
const SINKS = 62;
/** From when to when, of the evening, each thing goes. */
const SUN_GOES = [0, 0.8] as const,
  SKY_GOES = [0.15, 0.95] as const;
const AFTER: readonly (readonly [at: number, color: RGB])[] = [
  [0, hex("#93a3c6")],
  [0.5, hex("#a3a6c8")],
  [0.82, hex("#c3a6c8")],
  [1, hex("#e6b6ae")],
];
const HILLS_THEN = hex("#4f5c92"),
  WATER_THEN = hex("#7c93a8");
const FOOT = EYE_LINE + 90;

/** The evening's far picture in its layers, from the back to the front. */
export interface EveningSky {
  sky: Picture;
  clouds: Picture;
  hills: Picture;
  /** The hills' line against the sky. */
  ridge: (x: number) => number;
  sun: { x: number; y: number; r: number };
}
export const paintSunGlow = (
  c: CanvasRenderingContext2D,
  { x, y }: EveningSky["sun"],
  much = 1,
) => blob(c, x, y, 330, 210, hex("#fff0b8"), 0.75 * much);
export function paintSun(
  c: CanvasRenderingContext2D,
  { x, y, r }: EveningSky["sun"],
) {
  blob(c, x, y, r * 5, r * 5, hex("#fffbe0"), 0.95);
  c.fillStyle = "#fffef4";
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}
/** Its own air lies over the foot of the hills in the gap. */
export const paintSunnyAir = (
  c: CanvasRenderingContext2D,
  { x }: EveningSky["sun"],
  much = 1,
) => blob(c, x, EYE_LINE - 6, 170, 40, hex("#ffe9a8"), 0.5 * much);

const paintAfterglow = (dense: number) =>
  painting({ x: LAND.from, y: 0, w: LAND.wide, h: FOOT }, dense, (c) => {
    const g = c.createLinearGradient(0, 0, 0, EYE_LINE);
    for (const [at, color] of AFTER) g.addColorStop(at, css(color));
    c.fillStyle = g;
    c.fillRect(LAND.from, 0, LAND.wide, FOOT);
  });

/** That far picture at any moment of the dusk. */
export function sinkingSun(evening: EveningSky, dense: number) {
  const afterglow = paintAfterglow(dense),
    { from, wide } = LAND;
  const over = new Path2D(),
    under = new Path2D();
  over.moveTo(from, 0);
  under.moveTo(from, FOOT);
  for (let x = from; x <= from + wide; x += 2)
    for (const line of [over, under]) line.lineTo(x, evening.ridge(x));
  over.lineTo(from + wide, 0);
  under.lineTo(from + wide, FOOT);
  return (c: CanvasRenderingContext2D, gone: number) => {
    const sunk = ease(gone, ...SUN_GOES),
      later = ease(gone, ...SKY_GOES),
      sun = { ...evening.sun, y: evening.sun.y + SINKS * sunk };
    put(c, evening.sky);
    paintSunGlow(c, sun, 1 - 0.6 * sunk);
    c.save();
    c.globalAlpha = later;
    put(c, afterglow);
    c.globalAlpha = 1 - 0.72 * later;
    put(c, evening.clouds);
    c.restore();
    c.save();
    c.clip(over);
    // (Its shine is gone with the last of it.)
    c.globalAlpha = 1 - ease(sunk, 0.8, 1);
    paintSun(c, sun);
    c.restore();
    put(c, evening.hills);
    c.fillStyle = css(HILLS_THEN, 0.62 * later);
    c.fill(under);
    paintSunnyAir(c, sun, 1 - sunk);
  };
}
/** The sky's new color in the brook. */
export function duskOnWater(
  c: CanvasRenderingContext2D,
  water: Path2D,
  gone: number,
) {
  c.fillStyle = css(WATER_THEN, 0.4 * ease(gone, ...SKY_GOES));
  c.fill(water);
}
/** How much of the sun's light is still on the water. */
export const sunOnWater = (gone: number) => 1 - clamp(ease(gone, 0, 0.55));
/** The color at the very top of that sky, over the painting. */
export const topAfter = (gone: number) =>
  css(mix(hex("#7f8fc4"), AFTER[0][1], ease(gone, ...SKY_GOES)));
