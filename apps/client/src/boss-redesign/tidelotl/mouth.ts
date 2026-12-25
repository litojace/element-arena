// Tidelotl's mouth: the wide thin smile of the painting, and what it does
// when it attacks.
import type { Ctx } from "../kit/brush";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import { rim } from "../kit/mass";
import { vec, type Pt } from "../kit/view";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { HEAD, HEAD_VIEWS, MOUTH } from "./shape";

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

/**
 * Where its breath gathers and leaves: the middle of the round mouth it blows
 * with. From behind, where the head hides it, the edge of the head it would
 * come out past.
 */
export function blowsFrom(view: number): Pt {
  const { line, gape } = MOUTHS.o,
    seen = onHead(view, 0, MOUTH.y(0) + line(0) - gape(0) / 2);
  if (seen.facing > 0) return { x: seen.x, y: seen.y };
  const ahead = HEAD_VIEWS[view].at(vec(0, 0, 1)),
    along = (p: Pt) => p.x * ahead.x + p.y * ahead.y;
  return rim(HEAD, HEAD_VIEWS[view]).reduce((a, b) =>
    along(b) > along(a) ? b : a,
  );
}
