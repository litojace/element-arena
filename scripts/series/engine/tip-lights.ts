/** What burns at the tails' tips in a frame, and how bright each is in the
 *  finished picture: for check-lights.mts. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "./camera";
import { type Flame, lightFlame, type LitFlame } from "./flame-light";
import type { Studio } from "./studio";

/** Where one was drawn, in the picture's own pixels, and how large. */
export interface MarkedTip {
  who: CharacterId;
  x: number;
  y: number;
  half: number;
  /** Nothing for a bead: it lights nothing. */
  flame?: LitFlame;
}
/** A flame's or a bead's middle over its foot, and half as wide as it is, in
 *  art units. */
const MIDDLE_UP = 5,
  HALF = 7;

/** That one was just drawn at (x, y) as `c` is set now, `unit` an art unit there;
 *  a flame shines by itself (flame-light.ts). */
export function markTip(
  studio: Studio,
  who: CharacterId,
  { x, y }: { x: number; y: number },
  unit: number,
  flame?: Flame,
) {
  const m = studio.c.getTransform(),
    up = y - MIDDLE_UP * unit;
  const tip = {
    ...{ who, x: m.a * x + m.c * up + m.e, y: m.b * x + m.d * up + m.f },
    half: HALF * unit * Math.hypot(m.a, m.b),
  };
  studio.tips.push({
    ...tip,
    flame: flame && lightFlame(studio.c, tip, flame),
  });
}
/** The flames that shine in this frame so far. */
export const flamesOf = (studio: Studio): LitFlame[] =>
  studio.tips.flatMap(({ flame }) => (flame ? [flame] : []));

export interface SeenTip {
  who: CharacterId;
  /** Its brightest spot, 0 to 255: of all the places it was drawn at. Nothing
   *  where it burns past the picture's edge. */
  bright?: number;
  /** The left or right edge of the picture goes through it. */
  cut: boolean;
}
/** Less of it than this past an edge, or in from it, can't be told from whole,
 *  or from gone: a share of its half width. */
const CLEAR = 0.8;
const isCut = ({ x, y, half }: MarkedTip) =>
  // (Over the picture's top or under its foot nobody sees it.)
  y > -half &&
  y < FRAME.height + half &&
  [0, FRAME.width].some((edge) => Math.abs(x - edge) < CLEAR * half);
/** The brightest spot of each one that was drawn. */
export function measureTips({ c, tips }: Studio): SeenTip[] {
  const seen = new Map<CharacterId, number | undefined>(),
    cut = new Set<CharacterId>();
  for (const tip of tips) {
    const { who, x, y, half } = tip;
    if (isCut(tip)) cut.add(who);
    const inside =
      x > half && y > half && x < FRAME.width - half && y < FRAME.height - half;
    if (!inside) {
      seen.set(who, seen.get(who));
      continue;
    }
    const size = Math.max(1, Math.round(2 * half)),
      { data } = c.getImageData(
        ...([Math.round(x - half), Math.round(y - half), size, size] as const),
      );
    let top = 0;
    for (let i = 0; i < data.length; i += 4)
      top = Math.max(top, data[i], data[i + 1], data[i + 2]);
    seen.set(who, Math.max(top, seen.get(who) ?? 0));
  }
  return [...seen].map(([who, bright]) => ({
    ...{ who, bright },
    cut: cut.has(who),
  }));
}
