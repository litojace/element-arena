// Tidelotl's mouth: the wide thin smile of the painting, and what it does
// when it attacks.
import type { Ctx } from "../kit/brush";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { MOUTH } from "./shape";

export const MOUTHS = {
  smile: { half: 1, line: () => 0, dimple: 1 },
  smirk: { half: 0.92, line: (u) => u * 4.5 + 1.5, dimple: 0.8 },
  grin: { half: 0.96, line: () => 1, gape: (u) => 15 * bow(u), dimple: 0.7 },
  o: {
    half: 0.16,
    line: (u) => -10 + 8.5 * bow(u, 0.5),
    gape: (u) => 17 * bow(u, 0.5),
  },
  open: {
    half: 0.5,
    line: (u) => -6 + 9 * bow(u, 0.45),
    gape: (u) => 32 * bow(u, 0.5),
  },
  frown: { half: 0.56, line: (u) => -7 * u * u - 2 },
  wavy: { half: 0.66, line: (u) => Math.sin(u * 10) * 2.6 - 2 },
  // Its anger: the smile turned down, then teeth.
  pout: { half: 0.6, line: (u) => -19 * u * u + 1.5 + Math.sin(u * 4) * 0.8 },
  snarl: {
    half: 0.86,
    line: (u) => -13 * u * u + 3,
    gape: (u) => 17 * bow(u, 0.45),
    teeth: true,
  },
  // Roaring a chapter in: its corners dragged down, not a laugh.
  roar: {
    half: 0.72,
    line: (u) => 9 - 22 * u * u,
    gape: (u) => 31 * bow(u, 0.36),
    teeth: true,
  },
} satisfies Record<string, MouthShape>;
export type LotlMouth = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as LotlMouth[];

export const paintMouth = (
  ctx: Ctx,
  view: number,
  name: LotlMouth,
  m: Materials,
) =>
  drawMouth(
    ctx,
    (u, up) => onHead(view, u * MOUTH.half, MOUTH.y(u) + up),
    MOUTHS[name],
    m,
  );
