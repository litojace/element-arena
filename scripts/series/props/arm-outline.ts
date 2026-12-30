/**
 * The two edges of an arm of two bones, plush as the game's: a full shoulder,
 * a soft bend at the elbow, a forearm with a little belly and a wrist, a round
 * paw. As lines of short steps from the shoulder to the paw, in the body's own
 * art units; whoever draws it says where they begin.
 */
import type { Point } from "../engine/arms";
import { ease } from "../engine/time";
import { add, dot, part, roundInto, toward } from "./polyline";
import { between, roundTheElbow } from "./round-elbow";

export interface Jointed {
  shoulder: Point;
  elbow: Point;
  paw: Point;
  /** Half as thick as it is. */
  half: number;
}
/** The side it bends to, and the other. */
type Side = "inner" | "outer";

/** How round the crease inside the elbow is, against half its thickness: a
 *  third of the whole. */
const CREASE = 0.67;
/** So near half its thickness is the skin of the elbow from its joint. */
const ELBOW = 0.97;
/** How much fuller a shoulder is outside, a forearm before its middle, and how
 *  much slimmer a wrist, all against half its thickness. */
const FULL = 0.12,
  BELLY = 0.05,
  WRIST = 0.035;
/** Along the forearm: where the belly ends, and the wrist's middle. */
const BELLY_ENDS = 0.62,
  WRIST_AT = 0.76,
  WRIST_LONG = 0.2;
/** Bent from so far to so far, in radians, its outside becomes one round curve
 *  from `behind` its shoulder's joint on: there it is `half` as thick as that
 *  arm's half and turned `out` from the bone; it is in the forearm's own edge
 *  `joins` past the elbow, and `reach` from the elbow's joint at its furthest,
 *  both against that half. */
const ROUNDS = {
  ...{ from: 0.4, to: 0.85, behind: 9 },
  ...{ half: 0.8, out: 0.36, joins: 1.1, reach: 1.03 },
} as const;
/** Of a bone, at most so much is bent. */
const MOST = 0.85;
/** Art units a step. */
const STEP = 0.8;

const upperHalf = (k: number, side: Side) =>
  side === "inner"
    ? 1
    : 1 + FULL * Math.sin(Math.PI * Math.min(1, Math.max(0, k))) ** 2;
const foreHalf = (k: number) =>
  1 +
  BELLY * Math.sin(Math.PI * Math.min(1, Math.max(0, k) / BELLY_ENDS)) ** 2 -
  WRIST * Math.exp(-(((k - WRIST_AT) / WRIST_LONG) ** 2));

const bonesOf = ({ shoulder, elbow, paw }: Jointed) => {
  const upper = toward(shoulder, elbow),
    fore = toward(elbow, paw);
  return {
    ...{ upper, fore },
    turns: upper.x * fore.y - upper.y * fore.x >= 0 ? 1 : -1,
    upperLong: Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y),
    foreLong: Math.hypot(paw.x - elbow.x, paw.y - elbow.y),
    bend: Math.acos(Math.max(-1, Math.min(1, dot(upper, fore)))),
  };
};
/** Which way round its forearm turns from its upper arm: 1 is clockwise. */
export const bendsTo = (arm: Jointed): 1 | -1 =>
  bonesOf(arm).turns === 1 ? 1 : -1;
/** Square to a bone, toward that side. */
const across = (way: Point, turns: number, side: Side): Point => {
  const k = side === "inner" ? turns : -turns;
  return { x: -way.y * k, y: way.x * k };
};
/** One edge of the forearm, `at` from the elbow. */
export function foreEdge(arm: Jointed, side: Side) {
  const { fore, foreLong, turns } = bonesOf(arm),
    out = across(fore, turns, side);
  return {
    long: foreLong,
    way: fore,
    out,
    at: (at: number) =>
      add(add(arm.elbow, fore, at), out, arm.half * foreHalf(at / foreLong)),
  };
}
const stepped = (from: number, to: number, at: (k: number) => Point) => {
  const steps = Math.max(1, Math.ceil(Math.abs(to - from) / STEP));
  return Array.from({ length: steps + 1 }, (_, i) =>
    at(from + ((to - from) * i) / steps),
  );
};
/** How far from the elbow, on each bone, its edge leaves the straight. */
function cuts({ half }: Jointed, bend: number, side: Side) {
  const slope = Math.tan(bend / 2);
  if (side === "inner") {
    const cut = half * (1 + CREASE) * slope + 1;
    return { upper: cut, fore: cut };
  }
  // The corner out there is `slope * half` past the joint; so rounded that the
  // elbow keeps its thickness.
  const off = half / Math.cos(bend / 2) - half * ELBOW,
    cut = (2 * off) / Math.max(0.12, Math.sin(bend / 2)) - half * slope;
  return { upper: Math.max(1.5, cut), fore: Math.max(1.5, cut) };
}
/** The outside of a bent one, from behind the shoulder's joint to its paw. */
function roundOutside(arm: Jointed, asBuilt: Point[]): Point[] {
  const { upper, turns, bend, upperLong } = bonesOf(arm),
    k = ease(bend, ROUNDS.from, ROUNDS.to);
  if (!k) return asBuilt;
  const edge = foreEdge(arm, "outer"),
    joins = Math.min(arm.half * ROUNDS.joins, edge.long * 0.6),
    side = across(upper, turns, "outer"),
    turnedOut = add(upper, side, Math.tan(ROUNDS.out)),
    round = roundTheElbow(
      {
        at: add(
          add(arm.shoulder, upper, -ROUNDS.behind),
          side,
          arm.half * ROUNDS.half,
        ),
        way: toward({ x: 0, y: 0 }, turnedOut),
      },
      {
        at: edge.at(joins),
        way: toward(edge.at(joins), edge.at(joins + 0.2)),
      },
      {
        elbow: arm.elbow,
        out: toward(edge.way, upper),
        reach: arm.half * ROUNDS.reach,
      },
    );
  if (!round) return asBuilt;
  const past = asBuilt.findIndex(
    (at, i) =>
      i * STEP > upperLong + ROUNDS.behind &&
      dot(add(at, arm.elbow, -1), edge.way) >= joins,
  );
  if (past < 0) return asBuilt;
  return [
    ...between(asBuilt.slice(0, past + 1), round, k),
    ...asBuilt.slice(past + 1),
  ];
}
/** An edge as its two bones give it, bent at the elbow. */
function asBuilt(arm: Jointed, side: Side, root: number): Point[] {
  const { upper, upperLong, turns, bend } = bonesOf(arm),
    out = across(upper, turns, side),
    fore = foreEdge(arm, side),
    cut = cuts(arm, bend, side),
    leaves = upperLong - Math.min(cut.upper, upperLong * MOST),
    joins = Math.min(cut.fore, fore.long * MOST);
  const onUpper = (at: number) =>
    add(
      add(arm.shoulder, upper, at),
      out,
      arm.half * upperHalf(at / upperLong, side),
    );
  const NEAR = 0.2,
    begins = Math.min(-root, leaves - NEAR);
  return [
    ...stepped(begins, leaves, onUpper),
    ...roundInto(
      {
        at: onUpper(leaves),
        way: toward(onUpper(leaves - NEAR), onUpper(leaves)),
      },
      {
        at: fore.at(joins),
        way: toward(fore.at(joins), fore.at(joins + NEAR)),
      },
    ),
    ...stepped(joins, fore.long, fore.at),
  ];
}
/** One whole edge, from `root` behind the shoulder's joint (less than 0: past
 *  it) to the paw. */
export function edgeOf(arm: Jointed, side: Side, root: number): Point[] {
  if (side === "inner") return asBuilt(arm, side, root);
  // The same curve however much of it is asked for.
  const { upper } = bonesOf(arm),
    whole = roundOutside(arm, asBuilt(arm, side, ROUNDS.behind)),
    past = root - ROUNDS.behind;
  if (past > 0)
    return [add(whole[0], toward(whole[0], whole[1]), -past), ...whole];
  const from = whole.findIndex(
    (at) => dot(add(at, arm.shoulder, -1), upper) >= -root,
  );
  return whole.slice(Math.max(0, from));
}
/** Round the paw, from its inner edge to its outer one. */
export function roundPaw(arm: Jointed): Point[] {
  const { turns } = bonesOf(arm),
    { out } = foreEdge(arm, "inner"),
    from = Math.atan2(out.y, out.x),
    r = arm.half * foreHalf(1),
    STEPS = 24;
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const at = from - (turns * Math.PI * i) / STEPS;
    return add(arm.paw, { x: Math.cos(at), y: Math.sin(at) }, r);
  });
}
/** All round it: down its inner edge, round the paw, and back up. */
export const wholeArm = (arm: Jointed, inside: number, outside = inside) => [
  ...edgeOf(arm, "inner", inside),
  ...roundPaw(arm),
  ...edgeOf(arm, "outer", outside).reverse(),
];
/** The forearm's own edge runs on so far behind the elbow, and its outer edge
 *  so far up the upper arm, as a share of that. */
const RUNS_ON = 4,
  PARTS = 0.6;
/** From the elbow on, its inner edge from `from` past it. */
export function forearm(arm: Jointed, from = -RUNS_ON) {
  const inner = foreEdge(arm, "inner"),
    { upperLong } = bonesOf(arm);
  return [
    ...stepped(from, inner.long, inner.at),
    ...roundPaw(arm),
    ...edgeOf(arm, "outer", -upperLong * PARTS).reverse(),
  ];
}
/** Its middle, from `root` behind the shoulder, the elbow a little rounded. */
export function middleOf(arm: Jointed, root: number): Point[] {
  const { upper, fore, upperLong, foreLong } = bonesOf(arm),
    near = (long: number) => Math.min(long * 0.6, arm.half),
    into = add(arm.elbow, upper, -near(upperLong)),
    out = add(arm.elbow, fore, near(foreLong));
  return [
    add(arm.shoulder, upper, -root),
    part(arm.shoulder, into, 0.5),
    ...roundInto({ at: into, way: upper }, { at: out, way: fore }),
    arm.paw,
  ];
}
