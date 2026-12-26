/**
 * How a Plaza fighter moves its own parts when no emote plays: steps and
 * swinging arms while it walks, a gentle breath while it stands (owner,
 * 7 Dec 2026: Plaza champions should move like they do in the Lobby and in
 * battle, not be one picture that bobs). Drawn on its rig
 * (plaza-rig.ts), in whichever of the three views it shows.
 *
 * The motion is the battle rig's (animation/rig.ts), at the Plaza's pace:
 * - Walking: the legs step in time with the walk's bob (plaza-scene.ts
 *   `bodyPose`, |sin(12t)|: a foot is up at each bob), each arm swinging
 *   with the opposite leg. Side on, the legs and arms swing from hip and
 *   shoulder and the fighter leans a little into its way; from the front
 *   and back, the feet lift in turn and the weight shifts over the
 *   standing foot. The tail swishes once a stride, the head (and
 *   the ears it carries) nods with the steps, the wings flutter.
 * - Floating champions (HOVERING) never step: they glide, feet tucked,
 *   wings beating, as in battle. Heavy ones (a shell, a boulder) take
 *   shorter strides.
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
import { MIN_WIDTH } from "../animation/champion-moves";
import { CALM_SIZE, restPose, type EmotePose } from "./plaza-emote-moves";
import type { Arm } from "./plaza-arms";
import { holdRod } from "./plaza-rod-hand";
import type { PlazaView } from "./plaza-view";

/** Steps: radians a second, as the walk's bob (plaza-scene.ts). */
export const GAIT_RATE = 12;
/** Breath: radians a second, as the standing bob. */
export const BREATH_RATE = 2.4;

const HEAVY = new Set<CharacterId>(["terradon", "wombolder"]);
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export interface GaitInput {
  /** Seconds (the scene's clock) and this body's own phase. */
  time: number;
  phase: number;
  /** Walking (1) or standing (0), eased; on the ground (1) or in the air. */
  walk: number;
  ground: number;
  view: PlazaView;
  id: CharacterId;
  calm?: boolean;
  /** It fishes: the paw nearer the water, which holds the rod. */
  rod?: Arm;
  /** The prop paw's range (PlazaRig.prop). */
  prop?: { front: number; swing: number; side: number; sideSwing: number };
}

/** The pose this frame, written into `out` (a pose kept on the body). */
export function gaitPose(o: GaitInput, out: EmotePose = restPose()): EmotePose {
  const rest = restPose();
  Object.assign(out, rest);
  const floats = HOVERING.includes(o.id),
    heavy = HEAVY.has(o.id),
    side = o.view === "left",
    size = o.calm ? CALM_SIZE : 1;
  const walk = clamp(o.walk, 0, 1) * clamp(o.ground, 0, 1),
    still = (1 - clamp(o.walk, 0, 1)) * clamp(o.ground, 0, 1);
  const a = o.time * GAIT_RATE + o.phase,
    step = Math.sin(a),
    // A leg moving forward (side on) is the one off the ground.
    swingF = Math.cos(a);
  const w = walk * size,
    stride = heavy ? 0.6 : 1;
  if (w > 0) {
    if (floats) {
      // A glide: feet together and tucked, the paws held a little out,
      // the wings beating.
      out.legL = 0.06 * w;
      out.legR = -0.06 * w;
      out.armL = (0.12 + step * 0.05) * w;
      out.armR = (-0.12 + step * 0.05) * w;
      out.flap += Math.sin(o.time * 9 + o.phase) * 0.12 * w;
      out.tail += Math.sin(a / 2) * 0.12 * w;
      out.tilt = side && !o.calm ? -0.05 * w : 0;
    } else if (side) {
      out.legL = step * 0.42 * stride * w;
      out.legR = -step * 0.42 * stride * w;
      out.armL = -step * 0.5 * stride * w;
      out.armR = step * 0.5 * stride * w;
      if (!o.calm) {
        out.liftL = Math.max(0, swingF) * 2.5 * w;
        out.liftR = Math.max(0, -swingF) * 2.5 * w;
        out.tilt = -0.04 * w;
      }
      out.head = Math.sin(2 * a) * 0.02 * w;
      out.wings = step * 0.05 * w;
      out.flap += Math.abs(step) * 0.05 * w;
    } else {
      // Front and back: each foot lifts in turn (a little out to its
      // side), the weight over the other; each arm swings with the
      // opposite leg.
      if (!o.calm) {
        out.liftL = Math.max(0, step) * 3.5 * stride * w;
        out.liftR = Math.max(0, -step) * 3.5 * stride * w;
        out.tilt = step * 0.035 * w;
      }
      out.legL = Math.max(0, step) * 0.12 * w;
      out.legR = -Math.max(0, -step) * 0.12 * w;
      out.armL = -step * 0.28 * stride * w;
      out.armR = -step * 0.28 * stride * w;
      out.head = -step * 0.03 * w;
      out.flap += Math.abs(step) * 0.06 * w;
    }
    // The tail swishes once a stride, behind the step.
    out.tail += Math.sin(a - 0.6) * (side ? 0.15 : 0.22) * w;
  }
  if (still > 0) {
    const breath = Math.sin(o.time * BREATH_RATE + o.phase);
    // Breathing in: a touch taller (sq < 0), the paws a hair out.
    out.sq += -breath * 0.012 * still * (o.calm ? 0.5 : 1);
    if (!o.calm) {
      out.head += Math.sin(o.time * 1.3 + o.phase) * 0.025 * still;
      out.armL += breath * 0.04 * still;
      out.armR -= breath * 0.04 * still;
      out.tail += Math.sin(o.time * 2.9 + o.phase) * 0.12 * still;
      out.flap +=
        Math.sin(o.time * 2.8 + o.phase) * (floats ? 0.08 : 0.03) * still;
    }
  }
  // In the air (a jump): the feet tuck up.
  if (!floats && !o.calm) {
    const air = 1 - clamp(o.ground, 0, 1);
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
  if (o.rod && o.view === "down") holdRod(o.id, out, o.rod);
  out.sx = Math.max(MIN_WIDTH, 1 + out.sq * 0.8);
  out.sy = 1 - out.sq;
  out.mood = "normal";
  return out;
}
