import { group, line, path, type Pt } from "../../champion-redesign/kit";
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
/**
 * The closed paw is one soft round mitt over a haft that stands upright at
 * (0, 0), its fingertips on the left, with no toes of its own and no thumb (the
 * owner, 26 Dec 2026). Two short creases say where the fingers end.
 */
export const MITT =
  "M1 -7.2C-5 -7.2 -8 -4 -8 0C-8 4.4 -5 7.6 1 7.6C7 7.6 9.6 4.4 9.6 0C9.6 -4.4 7 -7.2 1 -7.2Z";
/** Its two creases, seen only where the fingertips are. */
export const CREASES = "M-6.8 -2.2H-3.2M-6.8 2.6H-3.2";
/** Between and beside the creases, one claw to each finger. */
export const FINGERS = [-4.4, 0.2, 4.8];
export const clawAt = (y: number) =>
  `M-6.4 ${n(y - 1.6)}Q-10 ${n(y - 1)} -9.8 ${n(y + 0.8)}Q-8.4 ${n(y + 1.9)} -6.4 ${n(y + 1.6)}Z`;
/** The hand under it, half as wide: it shows no second edge past the mitt. */
export const UNDER_MITT = 6.6;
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
/** From a haft that stands upright at (0, 0), its knuckles on the right. */
const placed = ({ at, lean, size }: SizedPaw, knuckles: Grip["knuckles"]) =>
  `translate(${at.join(" ")}) rotate(${lean}) scale(${knuckles * size} ${size})`;

/** The middle of the hand, on the knuckles' side of the haft, and its half. */
const middle = (paw: SizedPaw, knuckles: Grip["knuckles"]) => {
  const {
    at: [x, y],
    lean,
    size,
  } = paw;
  const out = knuckles * 0.8 * size,
    a = (lean * Math.PI) / 180;
  return {
    cx: x + out * Math.cos(a),
    cy: y + out * Math.sin(a),
    r: UNDER_MITT * size,
  };
};
type Stops = Parameters<Kit["linear"]>[2];
/**
 * The light across the whole hand, from the picture's upper left, in the fist's
 * own frame: however it is turned, the mitt is lit as the hand is.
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
  const { claws, fur } = paw,
    { knuckles, tips } = grip,
    shown = tips === "shown",
    place = placed(paw, knuckles);
  return (
    group(
      (claws && shown
        ? FINGERS.map((y) =>
            path(clawAt(y), claws, ' stroke-width="1.5"'),
          ).join("")
        : "") +
        path(
          MITT,
          lightOnFist(k, "mitt", paw, knuckles, coatOf(paw)),
          ' stroke-width="2.1"',
        ),
      place,
    ) +
    join(k, paw, grip) +
    (shown ? group(line(CREASES, fur.ink, 1.7, 0.55), place) : "")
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
