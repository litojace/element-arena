/** What burns at the tails' tips in a frame, and how bright each is in the
 *  finished picture: for check-lights.mts. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "./camera";
import type { Light } from "./light";
import type { Studio } from "./studio";

/** Where one was drawn, in the picture's own pixels, and how large. */
export interface MarkedTip {
  who: CharacterId;
  x: number;
  y: number;
  half: number;
  /** How far it shines by itself, 0 to 1: a flame does, whatever the room's
   *  light is. */
  shines: number;
  /** How far it has drawn in, 0 to 1. */
  small: number;
}
/** A flame's or a bead's middle over its foot, and half as wide as it is, in
 *  art units. */
const MIDDLE_UP = 5,
  HALF = 7;

/** That one burns at (x, y) as `c` is set now, `unit` an art unit there: a flame
 *  that `shines` lights itself (`flamesOf`). */
export function markTip(
  { c, tips }: Studio,
  who: CharacterId,
  { x, y }: { x: number; y: number },
  unit: number,
  shines = 0,
) {
  const m = c.getTransform(),
    up = y - MIDDLE_UP * unit;
  tips.push({
    ...{ who, x: m.a * x + m.c * up + m.e, y: m.b * x + m.d * up + m.f },
    half: HALF * unit * Math.hypot(m.a, m.b),
    shines,
    small: Math.max(0, 1 - unit),
  });
}
/** So far a flame lights what is by it, in halves of its own width: itself all
 *  over, and its tail's end a little. Its middle is that much higher than where
 *  it is marked. Its color is that of its own drawing, so it is left as it is. */
const NEAR = { reach: 5, up: 0.6, color: [1, 0.94, 0.8] } as const;
/** One that has drawn in no longer hides the pale end of its tail, which any
 *  shade turns gray: it lights that, faintly and warm, even where its own
 *  light is laid over the picture after the shade. So far under its
 *  middle, and that wide. */
const LIGHTS_UNDER = {
  reach: 6,
  down: 2.4,
  color: [1, 0.62, 0.28],
  power: 0.3,
} as const;
/** The flames that shine in this frame so far, as lights in the picture's own
 *  pixels: no shade that is laid over the picture makes them gray. */
export const flamesOf = ({ tips }: Studio): Light[] =>
  tips
    .flatMap(({ x, y, half, shines, small }) => [
      {
        ...{ x, y: y - NEAR.up * half, reach: NEAR.reach * half },
        ...{ color: NEAR.color, power: shines },
      },
      {
        ...{
          x,
          y: y + LIGHTS_UNDER.down * half,
          reach: LIGHTS_UNDER.reach * half,
        },
        ...{
          color: LIGHTS_UNDER.color,
          power: LIGHTS_UNDER.power * small,
        },
      },
    ])
    .filter(({ power }) => power > 0);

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
