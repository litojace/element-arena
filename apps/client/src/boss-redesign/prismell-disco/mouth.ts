// Its mouth: a wide lopsided grin, higher on one side, that fills the round
// face under the stalks.
import type { Ctx } from "../kit/brush";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import { MOUTH } from "./palette";
import type { Placed } from "../kit/on-skin";
import { onFront, onHead } from "./solids";

const HALF = 18,
  LEVEL = -7;
/** The smile itself: up at both ends, one more than the other. */
const grin = (u: number) => -4 + 6.5 * u * u + 2 * u;
const MOUTHS = {
  smile: {
    half: 1,
    line: grin,
    gape: (u) => 11.5 * bow(u, 0.62),
    dimple: 0.42,
  },
  smirk: { half: 0.92, line: (u) => -2 + 4 * u * u + 3.6 * u, dimple: 0.42 },
  open: {
    half: 0.9,
    line: (u) => grin(u) * 0.7,
    gape: (u) => 17 * bow(u, 0.55),
  },
  o: { half: 0.42, line: (u) => 2.4 * bow(u), gape: (u) => 13 * bow(u, 0.5) },
  wavy: { half: 0.9, line: (u) => Math.sin(u * 8) * 2 - 1.5 * u * u },
  flat: { half: 0.6, line: (u) => -1 - 2.4 * u * u },
  // Its temper: put out, and then a real tantrum.
  pout: { half: 0.66, line: (u) => 1.5 - 7 * u * u },
  snarl: {
    half: 0.92,
    line: (u) => 3 - 5 * u * u,
    gape: (u) => 11 * bow(u, 0.7),
    teeth: true,
  },
  roar: {
    half: 0.98,
    line: (u) => 6 - 8 * u * u,
    gape: (u) => 20 * bow(u, 0.5),
    teeth: true,
  },
} satisfies Record<string, MouthShape>;
export type MouthName = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as MouthName[];
function lipAt(view: number, u: number, up: number): Placed {
  const there = onHead(0, u * HALF, LEVEL + up);
  if (!view) return there;
  const { x, y, facing } = onFront(view, there);
  return { x, y, facing, wide: Math.max(0, facing), tilt: 0 };
}
export const mouthAt = (view: number) => lipAt(view, 0, -4);

export const paintMouth = (ctx: Ctx, view: number, name: MouthName) =>
  drawMouth(ctx, (u, up) => lipAt(view, u, up), MOUTHS[name], {
    ...MOUTH,
    fine: 0.85,
  });
