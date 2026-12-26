import { flat, group, line, path, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import type { Fur } from "../../champion-redesign/plush/soft";
import type { Kit, TailoredLayer } from "./types";

/**
 * A soft paw closed round something long. The champion's own paw rests open:
 * `keep: ""` takes it off with its arm, which the sleeve covers, and this one
 * comes out of the cuff instead. An arm hangs with its palm toward the body, so
 * which way round the hand is follows from the arm and the view alone
 * (`gripOf`): no costume says it, and none can get it wrong.
 */
export interface ClosedPaw {
  fur: Pick<Fur, "lit" | "mid" | "deep" | "ink">;
  /** The middle of the grip. */
  at: Pt;
  /**
   * The haft's lean from upright, in degrees, toward the end that comes out by
   * the thumb: the blade of a sword, the leaf of a fan.
   */
  lean: number;
  /** From the middle of the grip up to the wrist, under the cuff. */
  wrist: Pt;
  claws?: string;
  size?: number;
  /**
   * A bare forearm between cuff and wrist stays the champion's own, with what it
   * wears there: its place, as a path (TailoredLayer.keep). None under a sleeve
   * that comes down to the hand.
   */
  forearm?: string;
  /** What it holds goes up behind the cuff, not over it: a mallet carried low. */
  behindCuff?: boolean;
}
/** Whose hand it is: the arm's layer, and the way the champion truly faces. */
export interface HandOf {
  dir: RedesignView;
  arm: "armL" | "armR";
}
export interface Grip {
  /** On which side of the haft the knuckles are: 1 the viewer's right. */
  knuckles: 1 | -1;
  /** Its fingertips lie over the haft, or are out of sight behind it. */
  tips: "shown" | "hidden";
}
/**
 * From the front the knuckles are outside, and the fingers cross before the
 * haft to end on the belly's side. In profile they are ahead: the near paw
 * shows its back, the far one its inside. From behind the haft is beyond the
 * hand.
 */
export const gripOf = ({ dir, arm }: HandOf): Grip => {
  const right = arm === "armR";
  if (dir === "left") return { knuckles: -1, tips: right ? "hidden" : "shown" };
  return { knuckles: right ? 1 : -1, tips: dir === "up" ? "hidden" : "shown" };
};
/** Its three toes over a haft that stands upright at (0, 0). */
const TOES = [
  { y: -4.3, reach: 5.6 },
  { y: 0, reach: 6.4 },
  { y: 4.3, reach: 5.6 },
];
const HALF = 2.5;
const n = (v: number) => +v.toFixed(1);
/** The knuckles, from the toes back into the hand. */
const KNUCKLES = "M4.6 -6Q8 -6 8.6 0Q8 6 4.6 6Z";
/** From a haft that stands upright at (0, 0), its knuckles on the right. */
const placed = (
  { at, lean, size = 1 }: ClosedPaw,
  knuckles: Grip["knuckles"],
) =>
  `translate(${at.join(" ")}) rotate(${lean}) scale(${n(knuckles * size)} ${size})`;

/** The back of the hand, and the wrist up into the sleeve. */
const hand = (
  k: Kit,
  { fur, at: [x, y], wrist: [wx, wy], size = 1 }: ClosedPaw,
  knuckles: Grip["knuckles"],
) => {
  const r = 8 * size,
    cx = x + knuckles * 1.6 * size;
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
const toes = (k: Kit, paw: ClosedPaw, knuckles: Grip["knuckles"]) => {
  const { fur, claws } = paw;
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
      flat(KNUCKLES, fur.mid),
    placed(paw, knuckles),
  );
};

/**
 * The knuckles' own edge, under the hand: it shows only where they stand out
 * past the hand, as over a handle with the wrist far to the side. Twice the
 * pen's width, since the toes drawn over it hide its inner half.
 */
const knuckleEdge = (paw: ClosedPaw, knuckles: Grip["knuckles"]) =>
  group(
    path(KNUCKLES, paw.fur.mid, ' stroke-width="3.4"'),
    placed(paw, knuckles),
  );

/** The same paw from its back: its fingers go round the haft, out of sight. */
const fingerLines = (paw: ClosedPaw, knuckles: Grip["knuckles"]) =>
  group(
    line(
      "M4.4 -2.2Q6.6 -2.6 8.6 -2M4.4 2.2Q6.6 2.4 8.4 2.4",
      paw.fur.ink,
      1.7,
      0.5,
    ),
    placed(paw, knuckles),
  );

/** Where a paw closes on something straight, a part of the way to its tip. */
export const gripOn = (
  [fx, fy]: Pt,
  [tx, ty]: Pt,
  part: number,
): Pick<ClosedPaw, "at" | "lean"> => ({
  at: [n(fx + (tx - fx) * part), n(fy + (ty - fy) * part)],
  lean: n((Math.atan2(ty - fy, tx - fx) * 180) / Math.PI + 90),
});

/**
 * What an arm holds in it. Where its fingertips show: the hand, the cuff over
 * it, then the thing with the toes closed over it. Where they don't, the thing
 * is on the far side of hand and cuff.
 */
export const closedOn = (
  whose: HandOf,
  paw: ClosedPaw,
  held: (k: Kit) => string,
): TailoredLayer => {
  const { knuckles, tips } = gripOf(whose);
  return tips === "shown"
    ? {
        keep: paw.forearm ?? "",
        under: (k) =>
          knuckleEdge(paw, knuckles) +
          hand(k, paw, knuckles) +
          (paw.behindCuff ? held(k) : ""),
        over: (k) => (paw.behindCuff ? "" : held(k)) + toes(k, paw, knuckles),
      }
    : {
        keep: paw.forearm ?? "",
        under: (k) =>
          held(k) + hand(k, paw, knuckles) + fingerLines(paw, knuckles),
      };
};
