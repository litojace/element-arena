// What Snoozaku slams its lane with, a part of its own body grown as long as
// the lane: its nightcap, or its trunk where it is drawn as in version 1. The
// rig leaves its own out meanwhile, so there is only ever one of it.
import {
  isLent,
  lendPart,
  type CapSeat,
  type Root,
  rootOfPart,
} from "../../boss-lent-parts";
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import {
  SNOOZAKU_CAP,
  SNOOZAKU_TIP_LIGHT,
  SNOOZAKU_TRUNK,
} from "../../boss-snoozaku-rig";
import { mix } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { capLine, offFloor } from "./cap-line";
import { paintBrim, paintCap } from "./cap-paint";
import { mouthOf } from "./clouds";
import { type Lane, NODES } from "./limb";
import { LENDS, LIFTS, trunkLine } from "./trunk-line";
import { paintTrunk } from "./trunk-paint";

/** Where version 1's trunk grows out of the face, and whether that side is turned away. */
function rootOf(stage: Stage): Root {
  const root = rootOfPart(stage.fx.scene, SNOOZAKU_TRUNK);
  if (root) return root;
  const { x, ground, up, body } = mouthOf(stage),
    { boss } = stage;
  return {
    x: mix(boss.x, x, 0.72),
    y: ground - up - 9,
    behind: body === "behind",
  };
}
type Pen = Parameters<typeof paintTrunk>[0];
/** One limb over its lane, ready to be painted. */
interface Limb {
  /** The images its rig leaves out meanwhile. */
  parts: readonly string[];
  behind: boolean;
  nodes: number;
  /** How many of its nodes are still over the body once it has fallen. */
  over: number;
  paint(g: Pen, shown?: number): void;
  /** What stays in front of the body, even while the limb is behind it. */
  collar?(g: Pen): void;
}
function trunkLimb(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
  sway: number,
): Limb {
  const root = rootOf(stage),
    line = trunkLine(root, lane, grown, fallen, sway),
    reach = Math.hypot(lane.tx - lane.x, lane.ty - lane.y) || 1;
  return {
    parts: [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT],
    behind: root.behind,
    nodes: line.length,
    over: Math.ceil((LIFTS / (reach * grown)) * (NODES - 1)) + 1,
    paint: (g, shown) => paintTrunk(g, line, stage.low, shown),
  };
}
function capLimb(
  stage: Stage,
  root: CapSeat,
  behind: boolean,
  lane: Lane,
  grown: number,
  fallen: number,
  sway: number,
): Limb {
  const line = capLine(root, lane, grown, fallen, sway);
  return {
    parts: SNOOZAKU_CAP,
    behind,
    nodes: line.length,
    over: offFloor(line, lane),
    paint: (g, shown) => paintCap(g, line, root.brim, stage.low, shown),
    collar: (g) => paintBrim(g, root),
  };
}
/** The limb over its lane: `grown` out of the body so far, and `fallen` so far. */
export function drawLimb(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
) {
  const { scene } = stage.fx,
    root = rootOfPart(scene, SNOOZAKU_TRUNK),
    cap = root?.cap,
    long = grown > LENDS,
    // Coming or going under Reduce motion, the fainter of the two gives way.
    lends = long && stage.show >= 0.5;
  // The frame it gives its place back, the everyday one is still put away: it
  // is drawn that once more, so there is never a frame without it. (With
  // Reduce motion the long one is still fading there: it would be a second.)
  if (
    !long &&
    (stage.calm || !isLent(scene, cap ? SNOOZAKU_CAP[0] : SNOOZAKU_TRUNK))
  )
    return;
  const sway = 0.05 * Math.sin(stage.sway * 9),
    out = Math.max(grown, LENDS),
    limb = cap
      ? capLimb(stage, cap, !!root?.behind, lane, out, fallen, sway)
      : trunkLimb(stage, lane, out, fallen, sway),
    // In front of its face, or behind its head when it looks away.
    ground = limb.behind
      ? stage.boss.y + SNOOZAKU_FEET - 14
      : stage.beforeBossGround;
  if (lends) for (const part of limb.parts) lendPart(scene, part);
  if (fallen < 1) stage.stand(ground, (g) => limb.paint(g));
  else {
    // Fallen, it lies on the floor, under whoever it struck, and comes up over
    // its own body at the root.
    limb.paint(stage.fx.floorSolid);
    if (!limb.behind || cap)
      stage.stand(ground, (g) =>
        limb.paint(g, Math.min(limb.over, limb.nodes)),
      );
  }
  if (limb.collar) stage.stand(stage.beforeBossGround, (g) => limb.collar?.(g));
}
