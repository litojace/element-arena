import { flat, group, path, type Pt } from "../../champion-redesign/kit";
import type { Fur } from "../../champion-redesign/plush/soft";
import type { Kit, TailoredLayer } from "./types";

/**
 * A soft paw closed round something long. The champion's own paw rests open:
 * `keep: ""` takes it off with its arm, which the sleeve covers, and this one
 * comes out of the cuff instead: the hand behind what it holds, its toes
 * closed over it.
 */
export interface ClosedPaw {
  fur: Pick<Fur, "lit" | "mid" | "deep" | "ink">;
  /** The middle of the grip. */
  at: Pt;
  /** The haft's lean from upright, in degrees. */
  lean: number;
  /** On which side of the haft the back of the hand is: 1 the viewer's right. */
  back?: 1 | -1;
  /** From the middle of the grip up to the wrist, under the cuff. */
  wrist: Pt;
  claws?: string;
  size?: number;
}
/** Its three toes over a haft that stands upright at (0, 0). */
const TOES = [
  { y: -4.3, reach: 5.6 },
  { y: 0, reach: 6.4 },
  { y: 4.3, reach: 5.6 },
];
const HALF = 2.5;
const n = (v: number) => +v.toFixed(1);

/** The back of the hand, and the wrist up into the sleeve. */
const hand = (
  k: Kit,
  { fur, at: [x, y], back = 1, wrist: [wx, wy], size = 1 }: ClosedPaw,
) => {
  const r = 8 * size,
    cx = x + back * 1.6 * size;
  const shape = `M${n(wx - r * 0.9)} ${wy}L${n(wx + r * 0.9)} ${wy}Q${n(cx + r * 1.15)} ${n(y - r * 0.4)} ${n(cx + r)} ${n(y + r * 0.3)}Q${n(cx + r * 0.7)} ${n(y + r)} ${n(cx)} ${n(y + r)}Q${n(cx - r * 0.7)} ${n(y + r)} ${n(cx - r)} ${n(y + r * 0.3)}Q${n(cx - r * 1.15)} ${n(y - r * 0.4)} ${n(wx - r * 0.9)} ${wy}Z`;
  return k.form(
    shape,
    k.linear(
      "hand",
      [n(cx - r), n(y - r), n(cx + r), n(y + r)],
      [
        [0, fur.lit],
        [0.6, fur.mid],
        [1, fur.deep],
      ],
    ),
    "",
  );
};
/** Its toes closed over the haft, a claw at the end of each. */
const toes = (
  k: Kit,
  { fur, at, lean, back = 1, claws, size = 1 }: ClosedPaw,
) => {
  const fill = k.linear(
    "toes",
    [-6, -6, 6, 7],
    [
      [0, fur.lit],
      [0.7, fur.mid],
      [1, fur.deep],
    ],
  );
  return group(
    TOES.map(
      ({ y, reach }) =>
        (claws
          ? path(
              `M${-reach + 1} ${y - 1.7}Q${-reach - 3.4} ${y - 1} ${-reach - 2.6} ${y + 1}Q${-reach - 1} ${y + 2} ${-reach + 1} ${y + 1.7}Z`,
              claws,
              ' stroke-width="1.5"',
            )
          : "") +
        path(
          `M${-reach + HALF} ${y - HALF}H${reach}Q${reach + 1.4} ${y} ${reach} ${y + HALF}H${-reach + HALF}Q${-reach} ${y + HALF} ${-reach} ${y}Q${-reach} ${y - HALF} ${-reach + HALF} ${y - HALF}Z`,
          fill,
          ' stroke-width="1.7"',
        ),
    ).join("") +
      // The knuckles run back into the hand: no line across them.
      flat("M4.6 -6Q8 -6 8.6 0Q8 6 4.6 6Z", fur.mid),
    `translate(${at.join(" ")}) rotate(${lean}) scale(${n(back * size)} ${size})`,
  );
};

/** What an arm holds in it, over the cuff: behind its toes, before its hand. */
export const closedOn = (
  paw: ClosedPaw,
  held: (k: Kit) => string,
): TailoredLayer => ({
  keep: "",
  under: (k) => hand(k, paw),
  over: (k) => held(k) + toes(k, paw),
});
