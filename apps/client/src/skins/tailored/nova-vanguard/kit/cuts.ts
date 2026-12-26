import { drape } from "../../drape";
import type { Cut } from "../../alma-mexicana/garment";

/**
 * The crew's suits are all cut on the body most champions share, from the same
 * shoulders: only how far down one reaches and how wide it falls there differ.
 */
const n = (v: number) => +v.toFixed(1);
export interface Fall {
  /** How far down its hem hangs at the sides. */
  hem: number;
  /** Half its width there, from the front and in profile. */
  wide: readonly [front: number, side: number];
  /** How much lower the hem hangs in the middle. */
  sag?: number;
}
/** The middle of the body in profile. */
const SIDE_MIDDLE = 101.4;
export const cutTo = ({ hem, wide, sag = 5.4 }: Fall): Cut => {
  const [front, side] = wide,
    low = hem + sag,
    bend = n(121 + (hem - 121) * 0.45);
  const across = (middle: number, half: number) => {
    const at = (share: number) => n(middle + half * share);
    return `Q${at(-0.5)} ${low} ${n(middle)} ${low}Q${at(0.5)} ${low} ${at(1)} ${hem}`;
  };
  return {
    shape: {
      front: `M85 107Q78 112 74 120.6Q69.6 ${bend} ${n(100 - front)} ${hem}${across(100, front)}Q130.4 ${bend} 126 120.6Q122 112 115 107Z`,
      side: `M88 107Q81 112 77 121.6Q72.6 ${bend} ${n(SIDE_MIDDLE - side)} ${hem}${across(SIDE_MIDDLE, side)}Q130 ${bend} 123 120.6Q119 112 112 107Z`,
    },
    on: {
      front: drape([
        [108, 80, 120, 4],
        [121, 74, 126, 5],
        [bend, 71.4, 128.6, 5.6],
        [hem, n(100 - front), n(100 + front), sag],
      ]),
      side: drape([
        [108, 83, 116, 4],
        [121, 77, 123.2, 5],
        [bend, 74.4, 127.6, 5.6],
        [hem, n(SIDE_MIDDLE - side), n(SIDE_MIDDLE + side), sag],
      ]),
    },
    hem,
  };
};
/** The middle of the front, round the body. */
export const FRONT = { down: 0, left: -0.52, up: 0 } as const;
