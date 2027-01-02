/**
 * How a Plaza fighter moves its own parts when no emote plays: steps and
 * swinging arms while it walks, a gentle breath while it stands (owner,
 * 7 Dec 2026: Plaza champions should move like they do in the Lobby and in
 * battle, not be one picture that bobs). Drawn on its rig
 * (plaza-rig.ts), in whichever of the three views it shows.
 *
 * - Walking: the steps every champion takes (animation/walk.ts), worked out
 *   from the ground it covers (plaza-steps.ts): its feet stay where they are
 *   put down, each arm swings gently against the opposite leg, side on it
 *   leans a little into its way, and the tail swishes once a stride.
 * - Floating champions (HOVERING) never step: they glide, feet tucked,
 *   wings beating, as in battle.
 * - Standing: a breath (the body a touch taller, then back), a slow head
 *   tilt (the ears with it), the tail swaying, the wings breathing.
 * - A paw that holds a prop (UPRIGHT_PROP_ARM) swings half as far, and
 *   always inside its prop's range, so a mallet or a blade never comes
 *   near the face or cuts into the body.
 * - Reduce motion: the steps at CALM_SIZE, no lean, no lifts, and standing
 *   still (the breath only, at half).
 *
 * Units are plaza-emote-moves.ts's (rig units, radians; the art faces left
 * before the Plaza mirrors it, so forward is −x).
 */
import { HOVERING } from "../creature-design";
import type { CharacterId } from "@arena/shared";
import { legAt, legOf } from "../animation/walk-legs";
import type { Stride } from "../animation/walk";
import { MIN_WIDTH } from "../animation/champion-moves";
import { CALM_SIZE, restPose, type EmotePose } from "./plaza-emote-moves";
import { mirrored } from "./plaza-steps";
import { tailSwayAt } from "./plaza-tail";
import type { PlazaView } from "./plaza-view";

/** Breath: radians a second, as the standing bob. */
export const BREATH_RATE = 2.4;

/** How far an arm swings (radians): side on, and across the front and back. */
const ARMS = { side: 0.3, front: 0.17 };
type LegAt = ReturnType<typeof legAt>;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export interface GaitInput {
  /** Seconds (the scene's clock) and this body's own phase. */
  time: number;
  phase: number;
  /** Its steps (plaza-steps.ts), none while it stands; and the way it faces:
   *  right if more than 0. */
  stride?: Stride;
  face: number;
  /** On the ground (1) or in the air (0), eased. */
  ground: number;
  view: PlazaView;
  id: CharacterId;
  calm?: boolean;
  /** The prop paw's range (PlazaRig.prop). */
  prop?: { front: number; swing: number; side: number; sideSwing: number };
}

/** The pose this frame, written into `out` (a pose kept on the body). */
export function gaitPose(o: GaitInput, out: EmotePose = restPose()): EmotePose {
  const rest = restPose();
  Object.assign(out, rest);
  const floats = HOVERING.includes(o.id),
    side = o.view === "left",
    size = o.calm ? CALM_SIZE : 1,
    ground = clamp(o.ground, 0, 1),
    going = o.stride?.going ?? 0,
    still = (1 - going) * ground;
  if (o.stride) {
    const w = going * size;
    if (floats) {
      // A glide: feet together and tucked, the paws held a little out,
      // the wings beating.
      out.legL = 0.06 * w;
      out.legR = -0.06 * w;
      out.armL = 0.12 * w;
      out.armR = -0.12 * w;
      out.flap += Math.sin(o.time * 9 + o.phase) * 0.12 * w;
      out.tail += Math.sin(o.time * 3 + o.phase) * 0.1 * w;
    } else {
      setOnFeet(out, o, o.stride, size);
      // Each arm swings against the leg on its side; from the front they
      // go across, both the same way.
      const arms = o.stride.arms * size;
      out.armL = -arms * (side ? ARMS.side : ARMS.front);
      out.armR = arms * (side ? ARMS.side : -ARMS.front);
      out.tail += arms * 0.15;
    }
    if (side && !o.calm) out.tilt = -0.045 * w;
  }
  if (still > 0) {
    const breath = Math.sin(o.time * BREATH_RATE + o.phase);
    // Breathing in: a touch taller (sq < 0), the paws a hair out.
    out.sq += -breath * 0.012 * still * (o.calm ? 0.5 : 1);
    if (!o.calm) {
      out.head += Math.sin(o.time * 1.3 + o.phase) * 0.025 * still;
      out.armL += breath * 0.04 * still;
      out.armR -= breath * 0.04 * still;
      out.tail += tailSwayAt(o) * still;
      out.flap +=
        Math.sin(o.time * 2.8 + o.phase) * (floats ? 0.08 : 0.03) * still;
    }
  }
  // In the air (a jump): the feet tuck up.
  if (!floats && !o.calm) {
    const air = 1 - ground;
    out.liftL += air * 3;
    out.liftR += air * 3;
  }
  if (o.prop) {
    // The prop paw: half the swing, inside its prop's range (side on, or
    // from the front and back).
    const [mid, range] = side
      ? [o.prop.side, o.prop.sideSwing]
      : [o.prop.front, o.prop.swing];
    out.armR = clamp(out.armR * 0.5, mid - range, mid + range);
  }
  out.sx = Math.max(MIN_WIDTH, 1 + out.sq * 0.8);
  out.sy = 1 - out.sq;
  out.mood = "normal";
  return out;
}

/** Both legs where the walk's feet are. In Reduce motion they only turn. */
function setOnFeet(
  out: EmotePose,
  { id, face, calm }: GaitInput,
  stride: Stride,
  size: number,
) {
  const mirror = mirrored(face),
    own = legOf(id),
    seen = { ...stride, toX: stride.toX * mirror },
    [L, R] = stride.feet.map((foot) =>
      legAt(
        { ...foot, x: foot.x * mirror, line: foot.line * mirror },
        seen,
        own,
      ),
    ) as [LegAt, LegAt],
    { share } = stride;
  out.legL = L.turn * size * share;
  out.legR = R.turn * size * share;
  if (calm) return;
  out.stepL = L.x * share;
  out.stepR = R.x * share;
  out.liftL = -L.y * share;
  out.liftR = -R.y * share;
}
