// The crab king's measures, in its own units: x its left, y up, z ahead, the
// origin on the floor under it. Every view is this one body, turned.
import { DEG, vec, viewAt, type Vec, type View } from "../kit/view";

/** One unit in the battle's pixels: the size it was chosen at. */
export const UNIT = 0.774;
/** Its left side, on the viewer's right from the front, or its right. */
export type Side = "L" | "R";
export const SIDES: Side[] = ["R", "L"];
export const signOf = (side: Side) => (side === "L" ? 1 : -1);
/** A point given on its left, on either side. */
export const onSide = (p: Vec, side: Side): Vec =>
  vec(p.x * signOf(side), p.y, p.z);

/** The battle's eight facings: 0 at us, 2 to the right of the screen, 4 away. */
export const FACED: View[] = Array.from({ length: 8 }, (_, f) =>
  viewAt(f * 45 * DEG, f),
);
/** The same with nothing of the camera's tilt: both eyes stay level. */
export const LEVEL: View[] = [0, 45, 90, 135].map((deg, i) =>
  viewAt(deg * DEG, i, 0),
);
/** What is alike on both sides is drawn in five views, the rest mirrored. */
export const viewOf = (facing: number) => ({
  view: facing > 4 ? 8 - facing : facing,
  mirrored: facing > 4,
});

export const CRAB = { at: vec(0, 50, 48), size: vec(76, 40, 44) };
/** Where its eyestalks grow from: the middle of the two. */
export const BROW = vec(0, 66, 60);
/** Its castle: what it stands on, and where it sways about. */
export const BACK = vec(0, 40, -22);
export const TOWER_AT = vec(76, 54, -14);
export const KEEP_AT = vec(0, 64, -20);
export const GATE_AT = vec(0, 96, 31);
export const PEARL_AT = vec(0, 143, 34);
export const PEARL_R = 18;
/** The foot of its flag, on the turret and once that is gone. */
export const MAST = {
  whole: vec(0, 202, -20),
  worn: vec(6, 146, -20),
  /** How far it leans once the tide has been at it. */
  lean: 0.22,
};
/** Its towers' heights, of the one they are drawn at. */
export const TOWER_TALL: Record<Side, number> = { R: 1.04, L: 0.94 };

/** An arm's joints on its left, and how long each half is. */
export const SHOULDER = vec(58, 46, 42);
export const UPPER = 52,
  FORE = 40;
/** The big claw, and the one that holds the spade. */
export const CLAW_SIZE: Record<Side, number> = { R: 1.16, L: 0.94 };
/** The facing, for its right one, that hides a side tower behind the keep. */
export const TOWER_HIDDEN = 6;
/** Its claws are turned out a little, so they read from the side as well. */
const CLAW_TURN = 28 * DEG;
export const turnedOut = [Math.cos(CLAW_TURN), Math.sin(CLAW_TURN)] as const;
/** Its right claw's own views, by facing. */
export const CLAW_VIEWS: View[] = Array.from({ length: 8 }, (_, f) =>
  viewAt(f * 45 * DEG - CLAW_TURN, f),
);
/** Half an arm is drawn at four lengths, as it points at us more and more. */
export const LIMB_VIEWS = [1, 0.75, 0.5, 0.25];
/** The nearest of them for a half that shows this much of its length. */
export function limbViewOf(shown: number) {
  const name = Math.min(3, Math.max(0, Math.round((1 - shown) * 4)));
  return {
    name,
    short: Math.min(1.12, Math.max(0.6, shown / LIMB_VIEWS[name])),
  };
}
/** Its two walking legs a side: where each joins the body on its left, and from
 *  there the knee, the shin and the tip of the foot, with how thick it is. */
export type Bend = [x: number, y: number, z: number, r: number];
export interface LegShape {
  hip: Vec;
  bends: Bend[];
  /** The facings, for its right one, that hide it behind the body. */
  hidden: number[];
}
export const LEGS: Record<"leg" | "hind", LegShape> = {
  leg: {
    hip: vec(50, 34, 30),
    bends: [
      [0, 0, 0, 13],
      [48, 16, 6, 12],
      [68, -6, 16, 9],
      [76, -31, 22, 3.6],
    ],
    hidden: [5, 6],
  },
  hind: {
    hip: vec(60, 26, -24),
    bends: [
      [0, 0, 0, 12],
      [54, 5, -8, 11.5],
      [69, -8, -14, 8.5],
      [75, -23, -18, 3.6],
    ],
    hidden: [6, 7],
  },
};
export type LegName = keyof typeof LEGS;
export const LEG_NAMES = Object.keys(LEGS) as LegName[];
/**
 * Its body is drawn from nearer the floor than the battle sees the floor from
 * (kit/view.ts), and its feet stand on the battle's floor: the nearer a foot,
 * the lower it reaches, by this much of its depth. Some, not all of the floor's
 * own 0.65, so its legs keep their length.
 */
export const STANCE = 0.42;
const TILT = FACED[0].at(vec(0, 0, 1)).y;
/** That much of a foot's depth; a poster, seen from the floor itself, sets it to 0. */
export const FEET_DROP = { by: STANCE - TILT };
/** How far below the body's own floor a foot stands in a view, in units. */
export function standsLower(view: View, foot: Vec) {
  const depth = foot.z * Math.cos(view.yaw) - foot.x * Math.sin(view.yaw);
  return depth * FEET_DROP.by;
}
/** Where a leg stands on the floor, on its left. */
export function footOf(name: LegName): Vec {
  const { hip, bends } = LEGS[name],
    [x, , z] = bends[bends.length - 1];
  return vec(hip.x + x, 0, hip.z + z);
}
/** Where its spade stands, stuck in what is left of its left tower. */
export const STUCK_AT = vec(88, 86, -14);
