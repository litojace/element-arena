/** From the slam on we look from the door along the bench at the shut, black
 *  oven, over all the flour: the room, the lens and where each stands. */
import { clamp } from "../../../engine/time";
import type { Actor } from "../cast/actors";
import type { Ready } from "../clips/clip";
import { alongBench } from "../clips/lenses";
import {
  BENCH,
  BOX_LAST,
  BOX_LAST_STANDS,
  LAMPS,
  MOSSLOTH,
  floor,
} from "../kitchen-map";
import { ALL_LIT, dimmed } from "../kitchen/evening";
import { afterTheBlast } from "./over-flour";

/** The blast shook some of the flour off them. */
const SHAKEN = 0.6;
export const SHUT = {
  ...{
    ovenOpen: 0,
    evening: { ...ALL_LIT, fire: 0 },
    ...{ dusted: SHAKEN, sack: "burst" as const },
    covers: (ready: Ready) => afterTheBlast(ready),
  },
} as const;
/** The hanging lamps come back one after another, from the one over the box
 *  away toward the oven: so many are lit, and a half is one coming on. The oven's own never is
 *  again. */
export const backAgain = (lit: number) => {
  const evening = dimmed(ALL_LIT, 0.72),
    overTheBox = LAMPS.indexOf(4.5);
  return {
    ...evening,
    ...{ fire: 0, workLamp: 0 },
    lamps: evening.lamps.map((power, i) =>
      i > 0 && i <= overTheBox ? power * clamp(lit - (overTheBox - i)) : 0,
    ),
  };
};
export const ONE_LAMP = { ...SHUT, evening: backAgain(1) } as const;
export const COMES_BACK = {
  ...SHUT,
  evening: backAgain(LAMPS.length),
} as const;
export const PITCH_DARK = {
  ...SHUT,
  evening: { ...dimmed(ALL_LIT, 0), ...{ fire: 0, workLamp: 0 } },
} as const;

/** Each one's place at the bench's right end. */
export const AT_THE_END = {
  pyranda: floor(4.35, 2.45),
  mossloth: { ...MOSSLOTH[4], up: 0 },
  voltkit: floor(4.4, 0.4),
  cindrake: floor(4.5, -0.35),
} as const satisfies Partial<Record<Actor["id"], Actor["at"]>>;
/** On whoever stands across the room at `y`, feet at `feet` in the picture. */
export const seenAt = (
  y: number,
  focal: number,
  {
    feet = 1305,
    x = 540,
    ...eye
  }: { feet?: number; x?: number; up?: number; aside?: number } = {},
) => alongBench(floor(4.4, y), { focal, ...eye, on: { x, y: feet } });
/** From 53 on: the box, and the small cake with its nut; the cream on
 *  Cindrake's spoon in 52 was some of it. */
export const boxAtTheEnd =
  (number: 8 | 9) =>
  ({ box, nutOnCake }: Ready) => [
    nutOnCake(1, true),
    box(number, { ...BOX_LAST, up: BENCH.tall }, BOX_LAST_STANDS),
  ];
