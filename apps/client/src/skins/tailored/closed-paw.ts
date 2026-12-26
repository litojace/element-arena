import { mixHex } from "../../champion-markings";
import { flat, group, line, path, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import type { Fur } from "../../champion-redesign/plush/soft";
import { handShape } from "./hand-shape";
import { handSize } from "./hand-size";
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
/** A paw as it is drawn on its champion. */
type SizedPaw = ClosedPaw & { size: number };
/** How far its longest toe reaches past the haft, at size 1. */
const REACH = Math.max(...TOES.map(({ reach }) => reach));
/** Over a cord a larger paw grows up from its fingertips, off what hangs there. */
const sized = (
  k: Kit,
  paw: ClosedPaw,
  knuckles: Grip["knuckles"],
): SizedPaw => {
  const size = handSize(k.wearer),
    [x, y] = paw.at;
  return {
    ...paw,
    at: hangs(paw, knuckles) ? [x, n(y - REACH * (size - 1))] : paw.at,
    size,
  };
};
/** From a haft that stands upright at (0, 0), its knuckles on the right. */
const placed = ({ at, lean, size }: SizedPaw, knuckles: Grip["knuckles"]) =>
  `translate(${at.join(" ")}) rotate(${lean}) scale(${knuckles * size} ${size})`;

/** The middle of the hand, on the knuckles' side of the haft, and its half. */
const middle = (paw: SizedPaw, knuckles: Grip["knuckles"]) => {
  const {
    at: [x, y],
    wrist: [wx, wy],
    lean,
    size,
  } = paw;
  const out = knuckles * 1.6 * size,
    a = (lean * Math.PI) / 180;
  // Over a cord, the more its wrist is to the side the nearer the hand is to
  // it: its end meets the edge of the last toe, and shows no line past it.
  const back = hangs(paw, knuckles)
    ? (1.4 * size * (wx - x)) / (Math.hypot(wx - x, wy - y) || 1)
    : 0;
  return {
    cx: x + out * Math.cos(a) + back,
    cy: y + out * Math.sin(a),
    r: 8 * size,
  };
};
type Stops = Parameters<Kit["linear"]>[2];
/**
 * The light across the whole hand, from the picture's upper left, in the fist's
 * own frame: however it is turned, its toes and thumb are lit as the hand is.
 */
const lightOnFist = (
  k: Kit,
  name: string,
  paw: SizedPaw,
  knuckles: Grip["knuckles"],
  stops: Stops,
) => {
  const { cx, cy, r } = middle(paw, knuckles),
    a = (-paw.lean * Math.PI) / 180;
  const local = (px: number, py: number) => {
    const dx = (px - paw.at[0]) / paw.size,
      dy = (py - paw.at[1]) / paw.size;
    return [
      n(knuckles * (dx * Math.cos(a) - dy * Math.sin(a))),
      n(dx * Math.sin(a) + dy * Math.cos(a)),
    ] as const;
  };
  return k.linear(
    name,
    [...local(cx - r, cy - r), ...local(cx + r, cy + r)],
    stops,
  );
};
const coatOf = ({ fur }: ClosedPaw): Stops => [
  [0, fur.lit],
  [0.6, fur.mid],
  [1, fur.deep],
];

/** The back of the hand, and the wrist up into the sleeve. */
const hand = (k: Kit, paw: SizedPaw, knuckles: Grip["knuckles"]) => {
  const { cx, cy, r } = middle(paw, knuckles);
  return k.form(
    handShape(paw.wrist, [cx, cy], r),
    k.linear("hand", [n(cx - r), n(cy - r), n(cx + r), n(cy + r)], coatOf(paw)),
    "",
  );
};
/** Its toes closed over the haft, a claw at the end of each. */
const toes = (k: Kit, paw: SizedPaw, knuckles: Grip["knuckles"]) => {
  const { claws } = paw,
    fill = lightOnFist(k, "toes", paw, knuckles, coatOf(paw));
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
      flat(KNUCKLES, fill),
    placed(paw, knuckles),
  );
};

/**
 * Its thumb comes round the haft from the belly's side and lies over the tip of
 * the first finger. On something that hangs from the fist it reaches further
 * round, over the fingertips the cord comes out under.
 */
const THUMB = {
  round:
    "M-7.6 -3.4Q-8.6 -7 -5.6 -8.4Q-1.8 -9.6 0.8 -7.6Q2.6 -5.8 1 -4.2Q-0.6 -3 -3 -3.6Q-4.6 -3.6 -5 -1.6Q-7 -1.4 -7.6 -3.4Z",
  onCord:
    "M1 -8.8Q-5 -9.8 -8 -6.4Q-9.6 -3.6 -8.9 -0.4Q-7.8 2 -5.6 0.8Q-4.4 -0.4 -5 -2.6Q-4.4 -4.4 0.6 -4.2Q3 -6.6 1 -8.8Z",
};
/** Knuckles up, as a paw lies over a cord or a handle (`hangingFrom`). */
const KNUCKLES_UP = -90;
/** The lean of a paw from which something hangs. */
export const hangingFrom = (whose: HandOf) =>
  KNUCKLES_UP * gripOf(whose).knuckles;
const hangs = ({ lean }: ClosedPaw, knuckles: Grip["knuckles"]) =>
  lean === KNUCKLES_UP * knuckles;
const thumb = (k: Kit, paw: SizedPaw, knuckles: Grip["knuckles"]) =>
  group(
    path(
      hangs(paw, knuckles) ? THUMB.onCord : THUMB.round,
      lightOnFist(k, "thumb", paw, knuckles, [
        [0, mixHex(paw.fur.mid, paw.fur.lit, 0.6)],
        [1, paw.fur.mid],
      ]),
      ' stroke-width="1.7"',
    ),
    placed(paw, knuckles),
  );

/**
 * The knuckles' own edge, under the hand: it shows only where they stand out
 * past the hand, as over a handle with the wrist far to the side. Twice the
 * pen's width, since the toes drawn over it hide its inner half.
 */
const knuckleEdge = (paw: SizedPaw, knuckles: Grip["knuckles"]) =>
  group(
    path(KNUCKLES, paw.fur.mid, ' stroke-width="3.4"'),
    placed(paw, knuckles),
  );

/** The same paw from its back: its fingers go round the haft, out of sight. */
const fingerLines = (paw: SizedPaw, knuckles: Grip["knuckles"]) =>
  // Over a cord its knuckles are at the wrist, and under the cuff.
  hangs(paw, knuckles)
    ? ""
    : group(
        line(
          "M4.4 -2.2Q6.6 -2.6 8.6 -2M4.4 2.2Q6.6 2.4 8.4 2.4",
          paw.fur.ink,
          1.7,
          0.5,
        ),
        placed(paw, knuckles),
      );

/**
 * The wrist of a paw on a raised arm, which is drawn hanging before the rig
 * turns it out: straight down in front and from behind, a little ahead in
 * profile, and the hand goes on that way.
 */
export const raisedWrist = ({ dir }: HandOf, [x, y]: Pt): Pt =>
  dir === "left" ? [x + 5, y - 13] : [x, y - 14];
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
  const keep = paw.forearm ?? "";
  if (tips === "hidden")
    return {
      keep,
      under: (k) => {
        const own = sized(k, paw, knuckles);
        return held(k) + hand(k, own, knuckles) + fingerLines(own, knuckles);
      },
    };
  return {
    keep,
    under: (k) => {
      const own = sized(k, paw, knuckles);
      return (
        knuckleEdge(own, knuckles) +
        hand(k, own, knuckles) +
        (paw.behindCuff ? held(k) : "")
      );
    },
    over: (k) => {
      const own = sized(k, paw, knuckles);
      return (
        (paw.behindCuff ? "" : held(k)) +
        toes(k, own, knuckles) +
        thumb(k, own, knuckles)
      );
    },
  };
};
