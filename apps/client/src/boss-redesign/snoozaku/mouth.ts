// Snoozaku's mouth, half hidden behind its trunk: a small sly smile, and
// what it does when it sings, snores or is woken.
import type { Ctx } from "../kit/brush";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { MOUTH } from "./shape";

const MOUTHS = {
  smile: { half: 1, line: () => 0, dimple: 0.8 },
  o: {
    half: 0.42,
    line: (u) => -3 + 5 * bow(u, 0.5),
    gape: (u) => 13 * bow(u, 0.5),
  },
  open: {
    half: 0.72,
    line: (u) => -2 + 5 * bow(u, 0.45),
    gape: (u) => 21 * bow(u, 0.5),
  },
  grit: {
    half: 0.86,
    line: (u) => -5 * u * u + 1,
    gape: (u) => 9 * bow(u, 0.3),
    teeth: true,
  },
  flat: { half: 0.8, line: (u) => Math.sin(u * 9) * 1.6 - 6 * u * u },
  sleep: { half: 0.66, line: (u) => 1.5 - 3 * u * u, dimple: 0.5 },
  // Its anger: a pout, then bared teeth.
  pout: { half: 0.86, line: (u) => -14 * u * u + 2 },
  snarl: {
    half: 0.98,
    line: (u) => -14 * u * u + 4,
    gape: (u) => 14 * bow(u, 0.4),
    teeth: true,
  },
  // Its yawn into a new chapter, turned to a roar.
  roar: {
    half: 0.9,
    line: (u) => 4 - 15 * u * u,
    gape: (u) => 23 * bow(u, 0.4),
    teeth: true,
  },
} satisfies Record<string, MouthShape>;
export type SnoozakuFaceMouth = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as SnoozakuFaceMouth[];

export const paintMouth = (
  ctx: Ctx,
  view: number,
  name: SnoozakuFaceMouth,
  m: Materials,
) =>
  drawMouth(
    ctx,
    (u, up) => onHead(view, u * MOUTH.half, MOUTH.y(u) + up),
    MOUTHS[name],
    { ...m, gleam: m.fur[4] },
  );
