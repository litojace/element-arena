import { path, type Pt } from "../../champion-redesign/kit";
import {
  closedMitt,
  coatOf,
  middle,
  mittCreases,
  UNDER_MITT,
  type Knuckles,
} from "../../champion-redesign/plush/closed-mitt";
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
   * the first finger: the blade of a sword, the leaf of a fan.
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
  /** A bracer, or what it holds, lies across the wrist: the mitt keeps its line there. */
  crossed?: boolean;
}
/** Whose hand it is: the arm's layer, and the way the champion truly faces. */
export interface HandOf {
  dir: RedesignView;
  arm: "armL" | "armR";
}
export interface Grip {
  /** On which side of the haft the knuckles are: 1 the viewer's right. */
  knuckles: Knuckles;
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
/** Between and beside the creases, one claw to each finger. */
export const FINGERS = [-4.4, 0.2, 4.8];
export const clawAt = (y: number) =>
  `M-6.4 ${n(y - 1.6)}Q-10 ${n(y - 1)} -9.8 ${n(y + 0.8)}Q-8.4 ${n(y + 1.9)} -6.4 ${n(y + 1.6)}Z`;
const n = (v: number) => +v.toFixed(1);
/** A paw as it is drawn on its champion. */
type SizedPaw = ClosedPaw & { size: number };
/** How far its fingertips reach past the haft, at size 1, and past a cord. */
const REACH = 8,
  OVER_CORD = 6.4;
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
    at: hangs(paw, knuckles) ? [x, n(y - (REACH * size - OVER_CORD))] : paw.at,
    size,
  };
};
/** The back of the hand, and the wrist up into the sleeve. */
const hand = (k: Kit, paw: SizedPaw, knuckles: Grip["knuckles"]) => {
  const { cx, cy, r } = middle(paw, knuckles);
  return k.form(
    handShape(paw.wrist, [cx, cy], r),
    k.linear("hand", [n(cx - r), n(cy - r), n(cx + r), n(cy + r)], coatOf(paw)),
    "",
  );
};
/** How far the mitt reaches toward the wrist, at size 1, and its line past that. */
const MITT_HALF = 8,
  PAST_LINE = 1.6;
/**
 * Where the arm goes into the mitt: fur over the mitt's line, or the hand looks
 * like a ball stuck on (owner, 26 Dec 2026). None where the cuff comes down to
 * the mitt, which needs its line there; behind the cuff it is always safe.
 */
const join = (k: Kit, paw: SizedPaw, { knuckles, tips }: Grip) => {
  const { cx, cy, r } = middle(paw, knuckles),
    [wx, wy] = paw.wrist,
    long = Math.hypot(wx - cx, wy - cy) || 1,
    [ux, uy] = [(wx - cx) / long, (wy - cy) / long];
  const cuff = k.cuffEnds;
  // No further than the hand itself goes, nor past the cuff that lies over it.
  const bare = Math.min(
    long + r * 0.2,
    tips === "hidden"
      ? Infinity
      : cuff
        ? (cuff[0] - cx) * ux + (cuff[1] - cy) * uy
        : 0,
  );
  const shape = paw.crossed ? null : joinOf([cx, cy], r, [ux, uy], bare);
  if (!shape) return "";
  return (
    path(
      shape.fur,
      k.linear(
        "join",
        [n(cx - r), n(cy - r), n(cx + r), n(cy + r)],
        coatOf(paw),
      ),
      ' stroke="none"',
    ) +
    path(
      shape.sides,
      "none",
      ` stroke="${paw.fur.ink}" stroke-width="2.1" stroke-linecap="butt"`,
    )
  );
};
/** The fur over the mitt's line and the arm's two sides along it, for a hand
 *  `r` to either side of its `middle`: `bare` of the arm shows from there on,
 *  `toWrist`. Null where that is too little. (The Plaza's fishing paws take
 *  it too: plaza/plaza-mitt.ts.) */
export const joinOf = ([cx, cy]: Pt, r: number, [ux, uy]: Pt, bare: number) => {
  const edge = (MITT_HALF * r) / UNDER_MITT;
  if (bare < edge + PAST_LINE + 0.6) return null;
  // As far as the ring bows out on its long side, short of the cuff.
  const out = Math.min(edge + 4.4, bare - 0.6),
    half = r - 1.1;
  const at = (on: number, side: number) =>
    `${n(cx + ux * on - uy * side)} ${n(cy + uy * on + ux * side)}`;
  return {
    out,
    fur: `M${at(0, -half)}L${at(edge * 0.6, -half)}Q${at(edge, -half - 0.4)} ${at(out, -half)}L${at(out, half)}Q${at(edge, half + 0.4)} ${at(edge * 0.6, half)}L${at(0, half)}Z`,
    // The arm's own two sides go on over the thing it holds.
    sides: [-r, r]
      .map((side) => `M${at(edge * 0.8, side)}L${at(out, side)}`)
      .join(""),
  };
};
/** The mitt over the haft; its fingertips show where it closes toward us. */
const mitt = (k: Kit, paw: SizedPaw, grip: Grip) => {
  const { claws } = paw,
    { knuckles, tips } = grip,
    shown = tips === "shown";
  return (
    closedMitt(
      k,
      paw,
      knuckles,
      claws && shown
        ? FINGERS.map((y) =>
            path(clawAt(y), claws, ' stroke-width="1.5"'),
          ).join("")
        : "",
    ) +
    join(k, paw, grip) +
    (shown ? mittCreases(paw, knuckles) : "")
  );
};

/** Knuckles up, as a paw lies over a cord or a handle (`hangingFrom`). */
const KNUCKLES_UP = -90;
/** The lean of a paw from which something hangs. */
export const hangingFrom = (whose: HandOf) =>
  KNUCKLES_UP * gripOf(whose).knuckles;
const hangs = ({ lean }: ClosedPaw, knuckles: Grip["knuckles"]) =>
  lean === KNUCKLES_UP * knuckles;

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
 * it, then the thing with the mitt closed over it. Where they don't, the thing
 * is on the far side of hand and cuff.
 */
export const closedOn = (
  whose: HandOf,
  paw: ClosedPaw,
  held: (k: Kit) => string,
): TailoredLayer => {
  const grip = gripOf(whose),
    { knuckles, tips } = grip;
  const keep = paw.forearm ?? "";
  if (tips === "hidden")
    return {
      keep,
      under: (k) => {
        const own = sized(k, paw, knuckles);
        return held(k) + hand(k, own, knuckles) + mitt(k, own, grip);
      },
    };
  return {
    keep,
    under: (k) => {
      const own = sized(k, paw, knuckles);
      return hand(k, own, knuckles) + (paw.behindCuff ? held(k) : "");
    },
    over: (k) => {
      const own = sized(k, paw, knuckles);
      return (paw.behindCuff ? "" : held(k)) + mitt(k, own, grip);
    },
  };
};
