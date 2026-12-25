// Prismell's mouth: small, with a dip in the middle, and a little too smug.
import type { Ctx } from "../kit/brush";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { MOUTH } from "./shape";

/** The dip under its nose. */
const dip = (u: number) => 1.9 * Math.exp(-((u / 0.24) ** 2));
const MOUTHS = {
  // Ends well up, a hint of the dip between.
  smile: {
    half: 0.95,
    line: (u) => 0.45 * dip(u) - 1.4 + 3.4 * u * u,
    dimple: 0.45,
  },
  smirk: { half: 0.86, line: (u) => dip(u) + 2.6 * u, dimple: 0.4 },
  open: { half: 0.8, line: (u) => 1.5 * bow(u), gape: (u) => 9 * bow(u, 0.8) },
  o: { half: 0.4, line: (u) => 2 * bow(u), gape: (u) => 7.5 * bow(u, 0.5) },
  wavy: { half: 0.92, line: (u) => Math.sin(u * 8) * 1.3 - 2 * u * u },
  flat: { half: 0.62, line: (u) => -3 * u * u },
  // Its temper: put out, and then a real tantrum.
  pout: { half: 0.74, line: (u) => 1.6 - 7 * u * u },
  snarl: {
    half: 0.86,
    line: (u) => 3.4 - 6 * u * u,
    gape: (u) => 8 * bow(u, 0.75),
  },
  roar: {
    half: 0.92,
    line: (u) => 5.5 - 8 * u * u,
    gape: (u) => 13.5 * bow(u, 0.5),
  },
} satisfies Record<string, MouthShape>;
export type MouthName = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as MouthName[];
/**
 * How far round the head its middle is, half its width, and how much lower
 * than from the front it sits, by view. In profile it is drawn on the near
 * cheek: the front of it would be a dot.
 */
const SPAN = [
  { from: 0, half: MOUTH.half, low: 0 },
  { from: 0, half: MOUTH.half, low: 0 },
  { from: -12.5, half: 11, low: 2.5 },
];
/** The middle of its lips. */
export const mouthAt = (view: number) =>
  onHead(view, SPAN[view].from, MOUTH.y(0) - SPAN[view].low);

export const paintMouth = (
  ctx: Ctx,
  view: number,
  name: MouthName,
  m: Materials,
) =>
  drawMouth(
    ctx,
    (u, up) => {
      const { from, half, low } = SPAN[view];
      return onHead(view, from + u * half, MOUTH.y(u) - low + up);
    },
    MOUTHS[name],
    { ...m, gleam: m.fair[3], fine: 0.5 },
  );
