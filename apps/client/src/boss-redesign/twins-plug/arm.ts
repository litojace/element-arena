// Where a twin's cords go in a frame: how each hangs from the bell and bends
// at its joint, and how an arm reaches for what it holds.
import { TWIN_HOLD } from "../../boss-anchors/twin-hold";
import type { TwinPose } from "../../boss-vector-twins";
import { clamp } from "../kit/color";
import { vec, type Pt } from "../kit/view";
import type { TwinStage } from "../twins/skeleton";
import type { Pre } from "../twins/shape";
import { jointAt, tipAt } from "./cord";
import type { Reach } from "./cords/along";
import { FRONT, onRig } from "./shape";

export interface Limb {
  reach: Reach;
  way: 1 | -1;
}
/** Back to front: its legs, and its arms outside them. */
export const LIMBS: Limb[] = [
  { reach: "arm", way: -1 },
  { reach: "arm", way: 1 },
  { reach: "leg", way: -1 },
  { reach: "leg", way: 1 },
];
/** Where they leave the bell: up inside it, behind its hem. */
export const ROOTS: Record<Pre, Record<Reach, Pt>> = {
  fz: {
    arm: onRig("fz", FRONT.at(vec(43, 111, -8))),
    leg: onRig("fz", FRONT.at(vec(25, 101, 6))),
  },
  ck: {
    arm: onRig("ck", FRONT.at(vec(45, 109, -8))),
    leg: onRig("ck", FRONT.at(vec(24, 100, 6))),
  },
};
/** Its root on the bell, how it is turned there, and how far it bends more. */
export interface Bend {
  root: Pt;
  rot: number;
  bend: number;
}
/** Down for good, or waiting to be helped up: its cords go limp on the floor. */
const limp = (q: TwinPose) => clamp(q.droop) * clamp(q.gray);

/** Which arm Fizz waves, and how high. */
const WAVES = { way: -1, up: 1.3, bend: 0.12 };
/** How far out an arm hangs, for its foot to clear a leg's. */
const CLEAR = { fz: 0.06, ck: 0.2 };
/** How a cord hangs: as the pose has it, held to something, or on the floor. */
export function bendOf(
  stage: Pick<TwinStage, "q" | "twin" | "yaw">,
  pre: Pre,
  limb: Limb,
  j: number,
): Bend {
  const hangs = hanging(stage, pre, limb, j),
    lies = stage.q.trails ?? 0;
  if (!lies) return hangs;
  const laid = lying(stage.q, pre, limb, hangs.root);
  return {
    root: hangs.root,
    rot: hangs.rot + within(laid.rot - hangs.rot) * lies,
    bend: hangs.bend + within(laid.bend - hangs.bend) * lies,
  };
}
function hanging(
  { q, twin, yaw }: Pick<TwinStage, "q" | "twin" | "yaw">,
  pre: Pre,
  { reach, way }: Limb,
  j: number,
): Bend {
  const at = ROOTS[pre][reach],
    root = { x: at.x * way, y: at.y };
  if (reach === "arm" && way === q.holds) return holding(q, pre, root, way);
  const beat = q.clock * 2.4 + j * 1.3 + twin,
    down = limp(q),
    // They stream out behind it as it turns away.
    stream = Math.sin(yaw) * (reach === "leg" ? 0.3 : 0.2) * (1 - down),
    open =
      q.spread * (reach === "arm" ? 0.95 : 0.55) +
      (reach === "arm" ? CLEAR[pre] * (1 - down) : 0),
    waves = reach === "arm" && !twin && way === WAVES.way ? (q.wave ?? 0) : 0;
  return {
    root,
    rot:
      -way * (open - q.droop * 0.16 + down * (reach === "leg" ? 1.05 : 0.5)) +
      Math.sin(beat) * 0.08 * (1 - down) +
      stream -
      way * waves * (WAVES.up + Math.sin(q.clock * 5.2) * 0.12),
    bend:
      -way * (q.spread * 0.3 + down * 0.35 + waves * WAVES.bend) +
      Math.sin(beat - 0.9) * 0.14 * (1 - down) +
      stream * 0.6 -
      way * waves * Math.sin(q.clock * 5.2 - 0.8) * 0.2,
  };
}
const turned = ({ x, y }: Pt, by: number): Pt => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});
const within = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
/**
 * An arm whose copper end stays where the twins hold things (TWIN_HOLD),
 * however the body bobs: its shoulder stays on the bell, its elbow gives.
 */
const holding = (q: TwinPose, pre: Pre, root: Pt, way: 1 | -1) =>
  // The pose's heights are up, the bell's down.
  reaching(q, pre, { reach: "arm", way }, root, {
    x: way * TWIN_HOLD.x - q.dx,
    y: TWIN_HOLD.y + q.dy,
  });

/** On its side: how far out its cords' ends lie, from its upper cord down. */
const LAID = {
  floor: 33,
  out: { arm: { upper: 62, lower: 84 }, leg: { upper: 72, lower: 92 } },
};
/** A cord of a twin on its side: from the hem it drapes to the floor. */
function lying(q: TwinPose, pre: Pre, limb: Limb, root: Pt): Bend {
  // Out of its bell, and which of its two sides is up.
  const out = Math.sign(-Math.sin(q.roll)),
    upper = limb.way * Math.sin(q.roll) < 0;
  return reaching(
    q,
    pre,
    limb,
    root,
    {
      x: out * LAID.out[limb.reach][upper ? "upper" : "lower"],
      y: LAID.floor,
    },
    out > 0 ? -1 : 1,
  );
}

/**
 * How a cord turns and bends for its end to be at `to`, from the bell's
 * middle on the screen. `over`: which side of the way there its elbow is on.
 */
function reaching(
  q: TwinPose,
  pre: Pre,
  { reach, way }: Limb,
  root: Pt,
  to: Pt,
  over: 1 | -1 = way,
): Bend {
  const sized = ({ x, y }: Pt): Pt => ({
      x: x * way * q.squash,
      y: y / q.squash,
    }),
    joint = jointAt(pre, reach),
    tip = tipAt(pre, reach),
    upper = sized(joint),
    fore = sized({ x: tip.x - joint.x, y: tip.y - joint.y }),
    // The bell is turned.
    end = turned(to, -q.roll),
    go = { x: end.x - root.x, y: end.y - root.y },
    [a, b] = [Math.hypot(upper.x, upper.y), Math.hypot(fore.x, fore.y)],
    far = clamp(Math.hypot(go.x, go.y), Math.abs(a - b) + 0.5, a + b - 0.5),
    lift = Math.acos(clamp((a * a + far * far - b * b) / (2 * a * far), -1, 1)),
    toward = Math.atan2(go.y, go.x) + over * lift,
    rot = within(toward - Math.atan2(upper.y, upper.x)),
    elbow = { x: Math.cos(toward) * a, y: Math.sin(toward) * a },
    aim = Math.atan2(go.y - elbow.y, go.x - elbow.x);
  return { root, rot, bend: within(aim - Math.atan2(fore.y, fore.x) - rot) };
}
/** Where its joint and its copper end are, from the bell's middle. */
export function reachOf(pre: Pre, { reach, way }: Limb, q: TwinPose, b: Bend) {
  const joint = jointAt(pre, reach),
    tip = tipAt(pre, reach),
    sized = (x: number, y: number) => ({
      x: x * way * q.squash,
      y: y / q.squash,
    }),
    at = turned(sized(joint.x, joint.y), b.rot),
    end = turned(sized(tip.x - joint.x, tip.y - joint.y), b.rot + b.bend),
    elbow = { x: b.root.x + at.x, y: b.root.y + at.y };
  return { elbow, tip: { x: elbow.x + end.x, y: elbow.y + end.y } };
}
