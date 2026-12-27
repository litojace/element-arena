/**
 * How a redesigned champion's arms take a Plaza pose. Its arms are short and
 * its head is wide, so a raised arm needs what the battle rig gives it: the
 * champion's own softer swing, a shoulder that slides out, and a second
 * drawing with the paw open (champion-redesign/rig-limbs.ts, used here as it
 * is there). Without them the paw stays behind the head for a whole wave.
 * A champion that isn't redesigned turns its arms by the pose, as before.
 */
import type { CharacterId } from "@arena/shared";
import { propArmOf } from "../animation/rig";
import { PAWS, softly } from "../champion-redesign/plush/limb-motion";
import { redesignOf, type Redesign } from "../champion-redesign/registry";
import {
  keepLow,
  RAISED_AT,
  reachLimbs,
  swingLimbs,
  type RaisedArms,
} from "../champion-redesign/rig-limbs";
import type { EmoteMove, EmotePose } from "./plaza-emote-moves";
import type { PlazaView } from "./plaza-view";

export type Arm = "armL" | "armR";
export const isArm = (part: string): part is Arm =>
  part === "armL" || part === "armR";

/** An arm as drawn this frame: its turn, its shoulder's slide (rig units),
 *  its length, and whether it shows its raised drawing. */
export interface ArmPose {
  x: number;
  rotation: number;
  scaleY: number;
  raised: boolean;
}

/** A raise (radians) that turns freely at first, then only `slope` as fast:
 *  low enough to stay out from behind the head, still moving as a wave does. */
const beside =
  (slope: number): Raise =>
  (raise) =>
    raise < BESIDE_FROM ? raise : BESIDE_FROM + (raise - BESIDE_FROM) * slope;
const BESIDE_FROM = 0.4;
/** A paw that holds something up beside the head goes only so much higher. */
const heldUnder =
  (most: number): Raise =>
  (raise) =>
    softly(raise, most);
type Raise = (raise: number) => number;
/** The Plaza's own way with a champion's raised arms, from the front and back:
 *  its free paws, and its right one if that holds something. */
interface PlazaLimbs {
  free?: Raise;
  held?: Raise;
  armReach?: Redesign["armReach"];
}
/**
 * What a few champions need for a raised arm to show beside the big head (in
 * battle a cast's light shows the gesture):
 * - Duskveil's short sleeve, raised as high as a paw, is all behind its hood:
 *   here it swings out to the side, under the hood's hem, and its other paw
 *   stays on the lantern's pole.
 * - Sunbara's paws, raised high, are behind its hair: here they stay beside it.
 * - Halcyra's wings hang further out over a costume (halcyra.ts, OPEN), so the
 *   same raise took them behind its cheeks: here they stay beside them.
 * - Mystowl has no arms, and both its wings are one drawing that only beats:
 *   here each wing is its own piece and moves as that side's arm.
 * - Astrabun's mallet, held high, is behind the head.
 */
const PLAZA_LIMBS: Partial<Record<CharacterId, PlazaLimbs>> = {
  duskveil: {
    free: beside(0.4),
    held: heldUnder(0.25),
    armReach: { slide: 3, length: 1.55 },
  },
  sunbara: { free: beside(0.5) },
  halcyra: { free: beside(0.4) },
  mystowl: { free: beside(0.3), armReach: { slide: 1.5, length: 1 } },
  astrabun: { held: heldUnder(0.2) },
};

/** A champion's 2.0 design as the Plaza moves it, if it is drawn in one. */
export function plazaDesign(id: CharacterId): Redesign | undefined {
  const redesign = redesignOf(id),
    own = PLAZA_LIMBS[id];
  if (!redesign || !own) return redesign;
  const swing = redesign.limbSwing ?? PAWS.limbSwing!;
  return {
    ...redesign,
    armReach: own.armReach ?? redesign.armReach,
    limbSwing(turn, pose) {
      const raise = turn * pose.up,
        limit = pose.up < 0 ? (own.held ?? own.free) : own.free;
      return pose.lateral || raise <= 0 || !limit
        ? swing(turn, pose)
        : pose.up * limit(raise);
    },
  };
}

/** Front wings that are a champion's arms: the shoulder each turns about, on
 *  the viewer's right (art units; the left one mirrors it). */
const WING_SHOULDER: Partial<Record<CharacterId, readonly [number, number]>> = {
  mystowl: [119, 122],
};
/** The middle of the art, which the two wings lie either side of. */
const MIDDLE = 100;
/** The wings' crop cut into one piece for each side, with the arm it moves as
 *  and its joint. Null for wings that stay one piece. */
export function wingArms(
  {
    id,
    view,
    redesign,
  }: { id: CharacterId; view: PlazaView; redesign?: Redesign },
  [x, y, w, h]: readonly number[],
):
  | { arm: Arm; box: readonly number[]; joint: readonly [number, number] }[]
  | null {
  const shoulder = WING_SHOULDER[id];
  if (!redesign || !shoulder || view !== "down") return null;
  const [sx, sy] = shoulder;
  return [
    { arm: "armL", box: [x, y, MIDDLE - x, h], joint: [2 * MIDDLE - sx, sy] },
    { arm: "armR", box: [MIDDLE, y, x + w - MIDDLE, h], joint: [sx, sy] },
  ];
}

/** How far the free paw is raised to hold a rod out over the water, clear of
 *  the wide head: about level, more where a raise is held down (`beside`), and
 *  not at all for fins and tentacles, which reach out as they rest. */
const ROD_RAISE = 1.25,
  ROD_RAISE_BESIDE = 2.1;
export function rodRaise(id: CharacterId) {
  if (PLAZA_LIMBS[id]?.free) return ROD_RAISE_BESIDE;
  return redesignOf(id)?.armReach ? ROD_RAISE : 0;
}

/** The prop paw's range, for a champion that holds one (rig.ts `propArmOf`). */
export function plazaProp(id: CharacterId, redesign?: Redesign) {
  const prop: Redesign["propArm"] = propArmOf(id, redesign);
  return (
    prop && {
      front: prop.front,
      swing: prop.swing,
      side: prop.side,
      sideSwing: prop.sideSwing ?? prop.swing,
    }
  );
}

export type LowArms = Readonly<Record<Arm, boolean>>;
export interface ArmsOf {
  view: PlazaView;
  redesign?: Redesign;
  /** Which arms have a raised drawing here. */
  drawn: RaisedArms;
  /** Its right paw holds something: that arm never reaches. */
  holds: boolean;
  /** The arms whose paw holds a costume's thing up (an umbrella:
   *  skins/free-paw.ts), which would tip over behind the head. */
  low?: LowArms;
  /** Seen from behind with its arms drawn mirrored (REAR_ARMS_MIRRORED). */
  mirrored: boolean;
}

/** By this raise (radians) the raised drawing is wholly itself. */
const RAISED_FULLY = 1.5;
/** The most the raised drawing is stretched to meet the resting paw. */
const MOST_STRETCH = 1.25;
/** From the shoulder to the palm of the raised drawing, which hangs straight
 *  down (art units; raised-arm.ts). */
const RAISED_PALM = 30;
/** The right shoulder from the front, and its resting paw from there: how far
 *  out and down (art units). */
function restingPaw({ castHand, armSeat, pivots }: Redesign, id?: CharacterId) {
  const paw = castHand?.down.at ?? armSeat?.down?.rest,
    shoulder = (id && WING_SHOULDER[id]) ?? pivots?.down?.armR;
  return (
    paw &&
    shoulder && {
      shoulder,
      out: paw[0] - shoulder[0],
      down: paw[1] - shoulder[1],
    }
  );
}
/** Where the free (left) paw of `arm` is from the front (art units). */
export function freePaw(id: CharacterId, redesign: Redesign, arm: ArmPose) {
  const rest = restingPaw(redesign, id);
  if (!rest) return null;
  const out = arm.raised ? 0 : rest.out,
    down = (arm.raised ? RAISED_PALM : rest.down) * arm.scaleY,
    cos = Math.cos(arm.rotation),
    sin = Math.sin(arm.rotation);
  return {
    // (Its slide is in rig units: two art units each.)
    x: 2 * MIDDLE - rest.shoulder[0] + 2 * arm.x - (out * cos + down * sin),
    y: rest.shoulder[1] + down * cos - out * sin,
  };
}
/** An arm as the other side's would be, mirrored: `freePaw` then finds the right
 *  paw, seen from the other side. */
export const mirroredArm = (arm: ArmPose): ArmPose => ({
  ...arm,
  x: -arm.x,
  rotation: -arm.rotation,
});
/** The raised drawing takes over with its paw where the resting one was, and
 *  straightens as it rises: without this, a paw that rests out to the side
 *  jumps in to the belly for a frame and back out. */
function meetRestingPaw(redesign: Redesign, arm: ArmPose, up: 1 | -1) {
  const rest = arm.raised && restingPaw(redesign);
  if (!rest) return;
  const raise = arm.rotation * up,
    left =
      1 -
      Math.min(
        1,
        Math.max(0, (raise - RAISED_AT) / (RAISED_FULLY - RAISED_AT)),
      );
  // The raised drawing hangs straight down.
  const angle = Math.atan2(rest.out, rest.down),
    length = Math.min(
      MOST_STRETCH,
      Math.hypot(rest.out, rest.down) / RAISED_PALM,
    );
  arm.rotation = up * (raise + angle * left);
  arm.scaleY = 1 + (length - 1) * left;
}

/** The other paw's share of the free paw's raise: out past the cheek, below the
 *  gills, ears and hair that a full raise ends up behind. */
const OTHER_PAW_RAISE = 0.65;
/** By this raise (radians) a paw is up. */
const UP = 0.4;
/** A tail lies on the other paw's side: it drops this far (radians) out from
 *  behind the raised paw, and swishes this share of its own swing there. */
const TAIL_DROP = 0.35,
  TAIL_SWISH = 0.3;
/** Whether the free paw stays up through a move (not so in a clap). */
const freePawUp = ({ keys }: EmoteMove) =>
  keys.every(({ armL = 0 }) => armL >= UP);
/** Whether it is up alone (a wave, a fist pump): the body leans away from it. */
const freePawAlone = (move: EmoteMove) =>
  freePawUp(move) && move.keys.every(({ armR = 0 }) => armR > -UP);

/** Whether a fighter plays a move with a partner drawn the other way round from
 *  its `face`. With a partner the free paw is the near one: whoever holds
 *  something up in it stands turned, that to the outside and the other paw to
 *  them. A robe that is never mirrored (plaza-one-way.ts) has no choice: it is
 *  turned whenever it faces right. */
export const standsTurned = (
  move: EmoteMove,
  { low, oneWay }: { low: LowArms; oneWay?: boolean },
  face: number,
) => !!move.meet && (oneWay ? face > 0 : low.armL);

/** Whether a champion's right paw holds something of its own: a prop, or
 *  Duskveil's lantern pole. */
export const otherPawHolds = ({
  id,
  prop,
}: {
  id: CharacterId;
  prop?: object;
}) => !!(prop || PLAZA_LIMBS[id]?.held);

/** An emote's big gestures are the free paw's (armL, plaza-emote-moves.ts).
 *  Where that one holds something up, the other paw makes them, as in battle,
 *  unless it holds something too; the body then leans the other way. `turned`:
 *  it is drawn the other way round from its face (`standsTurned`). */
export function gestureWithOtherPaw(
  move: EmoteMove,
  pose: EmotePose,
  { id, low, prop }: { id: CharacterId; low: LowArms; prop?: object },
  turned: boolean,
) {
  if (turned)
    // Still toward the partner, for a body drawn turned.
    for (const lean of ["x", "tilt", "head", "body"] as const)
      pose[lean] = -pose[lean];
  if ((!low.armL && !turned) || otherPawHolds({ id, prop })) return pose;
  if (!low.armL) {
    // Neither holds a thing up: each does what the other would.
    if (!low.armR) [pose.armL, pose.armR] = [-pose.armR, -pose.armL];
    return pose;
  }
  const raise = Math.max(pose.armL, -pose.armR);
  pose.armR = -raise;
  if (!freePawUp(move)) return pose;
  // (It eases in and out with the move.)
  const up = Math.min(1, Math.max(0, pose.armL / UP)),
    mix = (own: number, taken: number) => own + (taken - own) * up;
  // (A high five is out at the side as it is.)
  if (move.clapAt === undefined)
    pose.armR = -mix(raise, raise * OTHER_PAW_RAISE);
  pose.tail = mix(pose.tail, TAIL_DROP + pose.tail * TAIL_SWISH);
  if (freePawAlone(move))
    for (const lean of ["tilt", "head", "body"] as const)
      pose[lean] = mix(pose[lean], -pose[lean]);
  return pose;
}

/** Both arms of `pose`. The pose keeps which are raised (`pose.raised`), so
 *  an arm that hovers where the drawings change over doesn't flicker. */
export function plazaArms(
  { view, redesign, drawn, holds, low, mirrored }: ArmsOf,
  pose: Pick<EmotePose, "armL" | "armR" | "tilt" | "raised">,
): Record<Arm, ArmPose> {
  // The battle works a side view out facing right, then mirrors it; the
  // Plaza's side art faces left.
  const flip = view === "left" ? -1 : 1;
  const armL = { x: 0, rotation: pose.armL * flip, scaleY: 1, raised: false },
    armR = { x: 0, rotation: pose.armR * flip, scaleY: 1, raised: false };
  const arms = { armL, armR };
  if (redesign) {
    swingLimbs(redesign, arms, view, {
      casting: false,
      lean: -pose.tilt,
      fallen: 0,
    });
    if (low?.armL) keepLow(armL, view);
    if (low?.armR) keepLow(armR, view);
    pose.raised = reachLimbs(redesign, arms, view, pose.raised ?? NONE, {
      drawn,
      still: holds ? "armR" : undefined,
    });
    armL.raised = pose.raised.armL;
    armR.raised = pose.raised.armR;
    if (view === "down") {
      meetRestingPaw(redesign, armL, 1);
      meetRestingPaw(redesign, armR, -1);
    }
  }
  if (flip < 0 !== mirrored)
    for (const arm of [armL, armR]) {
      arm.x = -arm.x;
      arm.rotation = -arm.rotation;
    }
  return arms;
}
const NONE: RaisedArms = { armL: false, armR: false };
