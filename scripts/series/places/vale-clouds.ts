/** The morning's clouds over the Vale, soft, lit from the west (the left). */
import { mix } from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { FRAME } from "../../../apps/client/src/story/comic/scenery/vale-frame";
import {
  paintSoftCloud,
  type CloudTones,
  type Swell,
} from "../props/soft-cloud";

const TONES: CloudTones = {
  lit: VALE.cloudLit,
  glow: mix(VALE.cloudLit, VALE.sunGlow, 0.4),
  shade: mix(VALE.cloudShade, VALE.cloudBelly, 0.35),
  deep: mix(VALE.cloudBelly, VALE.hazeBlue, 0.45),
};
const SUN = [-0.75, 0.66] as const;

/** A tall one that leans, a long low one, and a small one. */
const SHAPES = {
  tall: [
    [-0.34, 0.1, 0.3, 0.17],
    [-0.08, 0.2, 0.27, 0.25],
    [0.13, 0.28, 0.19, 0.2],
    [0.36, 0.09, 0.3, 0.14],
  ],
  long: [
    [-0.42, 0.06, 0.34, 0.11],
    [-0.12, 0.13, 0.27, 0.16],
    [0.26, 0.08, 0.36, 0.12],
  ],
  small: [
    [-0.14, 0.09, 0.27, 0.14],
    [0.16, 0.07, 0.26, 0.1],
  ],
} as const satisfies Record<string, readonly Swell[]>;

/** One of them, its base's middle at x, y, `size` pixels big. */
export const valeCloud = (
  c: CanvasRenderingContext2D,
  shape: keyof typeof SHAPES,
  { x, y, size }: { x: number; y: number; size: number },
) =>
  paintSoftCloud(c, {
    ...{ x, y, size, sun: SUN, tones: TONES },
    swells: SHAPES[shape],
    seed: Math.round(x + y),
  });

/** Where they stand in the Vale's sky, as shares of it. */
const OVER_THE_VALE = [
  ["tall", 0.07, 0.36, 290],
  ["long", 0.25, 0.2, 320],
  ["small", 0.43, 0.33, 230],
  ["tall", 0.61, 0.27, 340],
  ["small", 0.79, 0.36, 250],
  ["long", 0.95, 0.19, 300],
] as const;
export const cloudsOverTheVale = (c: CanvasRenderingContext2D) =>
  OVER_THE_VALE.forEach(([shape, x, y, size]) =>
    valeCloud(c, shape, { x: x * FRAME.w, y: y * FRAME.h, size }),
  );
