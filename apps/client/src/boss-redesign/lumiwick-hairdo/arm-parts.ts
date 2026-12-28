// How its streamers are laid in a frame: from behind the hoop out, the comb's
// end over everything, for it is in its hair.
import type { LumiPose } from "../../boss-lumiwick";
import { lerp } from "../kit/color";
import type { LumiStage, Side } from "../lumiwick/skeleton";
import { jointOf, type RunName } from "./arms";
import { strokeOf } from "./combing";
import { HOOP, SIZE, seated } from "./shape";

type Spot = { x: number; y: number };
/** Where each comes out from behind the hoop in a view, and to which side. */
interface Hold {
  x: number;
  way: 1 | -1;
}
export const HOLDS: Record<Side, Hold>[] = [
  { L: { x: 44, way: 1 }, R: { x: -44, way: -1 } },
  { L: { x: 42, way: 1 }, R: { x: -46, way: -1 } },
  { L: { x: 50, way: 1 }, R: { x: -38, way: -1 } },
  { L: { x: -46, way: -1 }, R: { x: 34, way: 1 } },
  { L: { x: -44, way: -1 }, R: { x: 44, way: 1 } },
];
export const holdAt = (view: number, side: Side): Spot =>
  seated({ x: HOLDS[view][side].x, y: -HOOP.y - 3 });

/** How a run is worn: turned out (+) or in (-), and how long and far out it looks. */
interface Worn {
  run: RunName;
  out: number;
  wide: number;
  long: number;
}
const worn = (run: RunName, out = 0, wide = 1, long = 1): Worn => ({
  run,
  out,
  wide,
  long,
});
/** Reaching towards us or away from us it looks shorter. */
const REACH = [
  worn("reach", 0.42, 0.82),
  worn("reach", 0.22, 0.94),
  worn("reach", 0),
  worn("reach", -0.2, 0.94),
  worn("reach", -0.4, 0.82),
];
function wornAs(pose: string, side: Side, view: number): Worn {
  if (pose === "slump") return worn("hang", 0.1);
  if (pose === "sweep" || pose === "point") return REACH[view];
  // Holding its hair down with both.
  if (pose === "wrap") return worn("comb", -0.06, 0.92, 0.94);
  if (pose === "up") return worn("comb", 0.2, 1.06, 1);
  return side === "L" ? worn("comb") : worn("hang");
}
const turned = ({ x, y }: Spot, a: number): Spot => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});
/** How far a stroke turns the arm at the hoop and at its joint. */
function strokeTurns(P: LumiPose) {
  const { through, off } = strokeOf(P);
  return {
    root: lerp(0.06, -0.09, through) + off * 0.09,
    tail: lerp(0.1, -0.22, through) + off * 0.2,
  };
}
function laid({ P, view }: LumiStage, side: Side, at: Spot, lift: number) {
  const pose = side === "L" ? P.al : P.ar,
    { run, out, wide, long } = wornAs(pose, side, view),
    { way } = HOLDS[view][side],
    combs = side === "L" && pose === "rest",
    stroke = combs ? strokeTurns(P) : { root: 0, tail: 0 },
    // What stands up lifts by leaning out; what lies, by coming up.
    raised = run === "comb" ? lift * 0.35 : -lift,
    rot = way * (out + raised + stroke.root),
    flutter = (side === "L" ? P.flutL : P.flutR) - 0.5,
    joint = jointOf(run),
    from = turned(
      { x: joint.x * SIZE * way * wide, y: joint.y * SIZE * long },
      rot,
    );
  return {
    run,
    root: { ...at, rot },
    tail: {
      x: at.x + from.x,
      y: at.y + from.y,
      rot: rot + way * (stroke.tail + (combs ? 0 : flutter * 0.26)),
    },
    sx: way * wide,
    sy: long,
  };
}
export function layRoot(stage: LumiStage, side: Side, at: Spot, lift: number) {
  const { run, root, tail, sx, sy } = laid(stage, side, at, lift),
    { place, upright, live } = stage;
  place(
    `arm${side}`,
    `arm_${run}_root`,
    upright,
    root.x,
    root.y,
    root.rot,
    live,
    sx,
    sy,
  );
  if (side === "R")
    place(
      `arm${side}tail`,
      `arm_${run}_free`,
      upright,
      tail.x,
      tail.y,
      tail.rot,
      live,
      sx,
      sy,
    );
}
/** The end with the comb in it. */
export function layComb(stage: LumiStage, at: Spot, lift: number) {
  const { run, tail, sx, sy } = laid(stage, "L", at, lift),
    { place, upright, live } = stage;
  place(
    "armLtail",
    `arm_${run}_comb`,
    upright,
    tail.x,
    tail.y,
    tail.rot,
    live,
    sx,
    sy,
  );
}
