/**
 * The sea risen over the Flats, at the trail's own scale: clear shallows with
 * the sand banks pale under them, channels gone deep, light netted over the
 * bottom and short crests of foam, all closing up toward the horizon. (The
 * comic's `flood` is its frame's size: across a trail its foam is smeared.)
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  mix,
  pen,
  texture,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { TRAIL_H, TRAIL_HORIZON, type TrailFrame } from "../trail-frame";
import { roadHalf } from "../trail-placement";
import { roadLine } from "../trail-road";

const HY = TRAIL_H * TRAIL_HORIZON;
/** Where it melts into the open sea of the far picture, and how softly. */
const JOIN = { top: HY + 57, soft: 60 } as const;

/** How far out the water at `y` lies: rows close up toward the horizon. */
const rowAt = (y: number) => 400 * Math.log(y - HY + 110);

/** One texel of it. */
function seaAt(x: number, y: number): [number, number, number, number] {
  const row = rowAt(y);
  const near = clamp01((y - HY) / (TRAIL_H - HY));
  const joined = clamp01((y - JOIN.top) / 110);
  // Banks show pale and a little sandy; the channels between run deep.
  const bank = fbm(x / 210, row / 44, 84, 3);
  let col = mix(SHALLOWS.sea, SHALLOWS.shoal, clamp01((bank - 0.36) * 2.4));
  col = mix(col, SHALLOWS.lagoon, 0.32);
  const shallow = clamp01((bank - 0.5) * 5) * joined;
  col = mix(col, SHALLOWS.sandWet, shallow * 0.2 * near);
  // The sun netted over the bottom where it is shallow.
  const net = Math.abs(fbm(x / 21, row / 8.5, 191, 2) - 0.5);
  col = mix(
    col,
    SHALLOWS.foam,
    clamp01(1 - net / 0.035) * (0.12 + shallow * 0.24) * near * joined,
  );
  // The swell: its backs light, its troughs deep, a chop over it.
  const warp = (fbm(x / 70, row / 24, 185, 3) - 0.5) * 6;
  const swell = Math.sin((row / 15 + warp + x / 300) * Math.PI);
  const lift = swell * 0.4 + (fbm(x / 24, row / 5, 186, 3) - 0.5) * 1.3;
  col =
    lift > 0
      ? mix(col, SHALLOWS.skyMid, clamp01(lift) * 0.3 * joined)
      : mix(col, SHALLOWS.seaDeep, clamp01(-lift) * 0.4 * joined);
  // Foam torn along the crests, in short lengths.
  const torn = fbm(x / 20, row / 3.4, 187, 3);
  const crest = clamp01((torn - 0.59) * 10) * clamp01((swell - 0.6) * 4);
  col = mix(col, SHALLOWS.foam, crest * 0.9 * joined);
  const wash = (y - JOIN.top) / JOIN.soft + (fbm(x / 110, y / 7, 188, 2) - 0.5);
  return [...tone(col, (0.5 - near) * 0.1), 255 * clamp01(wash)];
}

export function risenSea(c: Ctx, frame: TrailFrame) {
  texture(c, 0, JOIN.top, frame.w, TRAIL_H - JOIN.top, 1, seaAt);
}

/** How far under the road's near edge the water stands. */
export const WATERLINE = 9;

/** The road's shade on the water before it: it stands over the sea, the sun
 *  behind it. Painted before the road. */
export function roadShade(c: Ctx, frame: TrailFrame) {
  castShade(
    c,
    (s) => {
      const line = roadLine(frame.layout.bends);
      s.beginPath();
      for (const [x, y] of line) s.lineTo(x, y);
      for (const [x, y] of [...line].reverse())
        s.lineTo(x + 5, y + roadHalf(y) + WATERLINE + 9);
      s.closePath();
      s.fill();
    },
    4,
  );
}

/** Foam where the sea meets stone from `x0` to `x1`, `yAt` its line: flecks
 *  and runs of it, never an even edge. */
export function stoneFoam(
  c: Ctx,
  x0: number,
  x1: number,
  yAt: (x: number) => number,
  seed: number,
) {
  const STEP = 6;
  c.lineCap = "round";
  c.strokeStyle = css(SHALLOWS.foam, 0.85);
  for (let x = x0; x < x1; x += STEP) {
    const much = clamp01((fbm(x / 26, 2, seed, 2) - 0.42) * 5);
    if (much < 0.15) continue;
    const dip = (fbm(x / 9, 5, seed + 1, 2) - 0.5) * 2.4;
    c.beginPath();
    c.moveTo(x, yAt(x) + dip);
    c.lineTo(Math.min(x1, x + STEP), yAt(x + STEP) + dip * 0.6);
    c.lineWidth = pen(1 + much * 2.4);
    c.stroke();
  }
}
