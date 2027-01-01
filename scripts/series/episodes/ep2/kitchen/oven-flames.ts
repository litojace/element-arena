/** The flames in the oven (oven-inside.ts): behind the pile of logs, up from
 *  between them, and by the mouth on the embers. Seen from the side only what
 *  is near the mouth shows past its rim, so there each row has flames of its
 *  own, as tall and lively as from the front. */
import type { Fire, Flame } from "../../../props/fire/flames";
import { BENCH, OVEN } from "../kitchen-map";
import type { Lens } from "./lens";
import { coals } from "./oven-coals";
import { PILE } from "./oven-logs";
import { CM, facingDoor, facingUs, painted, type Surface } from "./surfaces";

const { face, mouth } = OVEN,
  FLOOR = BENCH.tall,
  DENSE = 6;
type Span = readonly [number, number];
/** One flame: `at` from the left of its row, 0 to 1; its size in units. */
type Row = readonly { at: number; wide: number; tall: number }[];
interface Seen {
  /** From where to where the row goes, in the room, and how far in it is. */
  span: Span;
  deep: number;
  flames: Row;
}
interface Standing {
  /** What its flames come up from. */
  foot: number;
  front: Seen;
  side: Seen;
  seed: number;
}
export const FLAMES = {
  behind: {
    foot: FLOOR,
    front: {
      ...{ span: [mouth.back, mouth.front], deep: face - 0.76 },
      flames: [
        { at: 0.06, wide: 0.33, tall: 0.6 },
        { at: 0.3, wide: 0.38, tall: 0.8 },
        { at: 0.56, wide: 0.4, tall: 0.76 },
        { at: 0.8, wide: 0.36, tall: 0.7 },
        { at: 0.97, wide: 0.27, tall: 0.5 },
      ],
    },
    side: {
      ...{ span: [face - 0.5, face], deep: mouth.back + 0.1 },
      flames: [
        { at: 0.3, wide: 0.22, tall: 0.94 },
        { at: 0.52, wide: 0.18, tall: 0.8 },
        { at: 0.67, wide: 0.14, tall: 1 },
        { at: 0.81, wide: 0.13, tall: 0.82 },
        { at: 0.92, wide: 0.08, tall: 0.55 },
      ],
    },
    seed: 2,
  },
  between: {
    foot: PILE.hollows,
    front: {
      // (Past the pile on both sides, or its outer flames are cut upright.)
      ...{ span: [PILE.back - 0.12, PILE.front + 0.12], deep: face - 0.45 },
      flames: [
        { at: 0.2, wide: 0.16, tall: 0.4 },
        { at: 0.37, wide: 0.24, tall: 0.62 },
        { at: 0.57, wide: 0.22, tall: 0.5 },
        { at: 0.77, wide: 0.18, tall: 0.56 },
      ],
    },
    side: {
      ...{ span: [face - 0.4, face], deep: PILE.back + 0.02 },
      flames: [
        { at: 0.42, wide: 0.14, tall: 0.62 },
        { at: 0.66, wide: 0.12, tall: 0.5 },
      ],
    },
    seed: 31,
  },
  before: {
    foot: FLOOR,
    front: {
      ...{ span: [mouth.back, mouth.front], deep: face - 0.07 },
      flames: [
        { at: 0.07, wide: 0.18, tall: 0.4 },
        { at: 0.21, wide: 0.15, tall: 0.28 },
        { at: 0.87, wide: 0.15, tall: 0.3 },
        { at: 0.96, wide: 0.16, tall: 0.42 },
      ],
    },
    side: {
      ...{ span: [face - 0.2, face], deep: PILE.front + 0.04 },
      flames: [
        { at: 0.52, wide: 0.07, tall: 0.42 },
        { at: 0.68, wide: 0.05, tall: 0.24 },
      ],
    },
    seed: 77,
  },
} as const satisfies Record<string, Standing>;
/** So high is the picture they are painted on: none is cut at its tip. */
const HIGH = 1.1;

const HEAP_HIGH = 0.085;
const heaps = new Map<number, Surface["art"]>();
/** (Painted once for each width.) */
function heap(wide: number) {
  const art = heaps.get(wide) ?? coals(wide, HEAP_HIGH);
  heaps.set(wide, art);
  return art;
}
/** A row of them, square to the lens. */
export function flamesIn(
  { molten }: Fire,
  lens: Lens,
  t: number,
  row: keyof typeof FLAMES,
): Surface[] {
  const wall = lens.looks === "wall",
    { foot, seed, front, side }: Standing = FLAMES[row],
    { span, deep, flames } = wall ? side : front,
    wide = (span[1] - span[0]) * CM;
  const square = (high: number) =>
    wall
      ? facingUs(span, deep, [foot, foot + high])
      : facingDoor(deep, span, [foot, foot + high]);
  const fire: Surface = {
    moves: true,
    art: painted(wide, HIGH * CM, DENSE, (c) =>
      molten.together(
        c,
        flames.map((it, n): Flame => ({
          ...{ x: wide * it.at, y: HIGH * CM - 1 },
          ...{ wide: it.wide * CM, tall: it.tall * CM },
          ...{ t, seed: seed + n * 7 },
        })),
      ),
    ),
    corners: square(HIGH),
  };
  // (Those behind the pile are the widest row: a heap of coals feeds it.)
  return row === "behind"
    ? [fire, { art: heap(span[1] - span[0]), corners: square(HEAP_HIGH) }]
    : [fire];
}
