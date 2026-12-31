import type {
  Fidget,
  Joint,
  PetBone,
  PetMoves,
  PetTrick,
} from "../../pets/pet-rig";
import type { PetView } from "../../pets/pet-art";

/**
 * How a 2.0 body moves (owner, 30 Dec 2026: the old moves put one part
 * through another). Each species has its own set in this folder, in place of
 * the rig's own fidgets and tricks (pets/pet-rig.ts), which stay as they were
 * for version 1's bodies. The rig keeps what is common: breathing, blinking,
 * walking, looking about, the springs of ears and tail.
 *
 * Rules, held by tests/unit/pet-moves.test.ts in every view:
 * - an arm turns on its own shoulder and never comes over the eyes, the mouth
 *   or the head's outline;
 * - nothing changes its place in the drawing order during a move, and no
 *   move turns the pet round: what must be hidden (a curled Quillpup's face,
 *   a tucked Shellkin's head) goes into something drawn for it, in the view
 *   it is in (kept.ts);
 * - nothing shivers faster than about four times a second.
 */
export type Pose = Record<PetBone, Joint>;
/** What a move knows of the pet this frame. */
export interface Moment {
  view: PetView;
  side: boolean;
  /** Seconds on the pet's clock. */
  t: number;
  /** A joint's point in this view (art units), if it has one. */
  at: (bone: PetBone) => readonly [number, number] | null;
}
/** The whole pet: how high (art units), leaning and squashed. */
export interface Whole {
  lift: number;
  tilt: number;
  sx: number;
  sy: number;
}
export interface TrickMove {
  whole: (q: number, t: number) => Whole;
  parts: (P: Pose, q: number, m: Moment) => void;
}
/** How far a joint may turn (radians, least and most). */
export type Reach = readonly [least: number, most: number];

export interface PetMotion {
  /** Which of its moves it does when, where it differs from version 1. */
  moves?: Partial<PetMoves>;
  fidgets: Partial<Record<Fidget, (P: Pose, p: number, m: Moment) => void>>;
  /** How long a trick takes here, where it differs from the rig's (s). */
  seconds?: Partial<Record<PetTrick, number>>;
  /** Its own drawing of a trick; the rest (a spin, a signature) are the rig's. */
  tricks: Partial<Record<PetTrick, TrickMove>>;
  /** Wingbeats: `beat` -1 to 1, `pace` 0 hovering to 1 flying along. */
  fly?: (P: Pose, beat: number, pace: number, k: number, m: Moment) => void;
  /** Its joints' reach in each view: no move, not even two at once, passes it. */
  reach?: Partial<Record<PetView, Partial<Record<PetBone, Reach>>>>;
}

/* ---------------------------------------------------------------- timing */

export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
const smooth = (u: number) => u * u * (3 - 2 * u);
/** 0 → 1 → 0, soft at both ends. */
export const swell = (q: number) => Math.sin(clamp(q, 0, 1) * Math.PI) ** 2;
/** In over its first `edge`, held, out over its last, soft at both ends. */
export const hold = (q: number, edge = 0.22) =>
  smooth(clamp(Math.min(q / edge, (1 - q) / edge), 0, 1));
/** A sway of `n` whole swings over a move, dying in and out with it. */
export const swing = (q: number, n: number, edge = 0.18) =>
  Math.sin(q * Math.PI * 2 * n) * hold(q, edge);
/**
 * A value led through points of a move, [how far through, value], soft
 * between each two.
 */
export function along(
  q: number,
  points: readonly (readonly [number, number])[],
) {
  const next = points.findIndex(([at]) => at > q);
  if (next < 0) return points.at(-1)![1];
  if (next === 0) return points[0]![1];
  const [q0, v0] = points[next - 1]!,
    [q1, v1] = points[next]!;
  return v0 + (v1 - v0) * smooth((q - q0) / (q1 - q0));
}
/** 0 → 1 → 0 over a jump's landing: the eyes shut for joy. */
export const landed = (q: number) => hold((q - 0.45) / 0.55, 0.24);
/** A height squashed or stretched by `by`, its width keeping the volume. */
export const squash = (by: number, lift = 0, tilt = 0): Whole => ({
  lift,
  tilt,
  sx: 1 / (1 + by),
  sy: 1 + by,
});
/** `n` hops, `high`, with a small squash as each lands. */
export const hops = (q: number, n: number, high: number): Whole => {
  const h = Math.abs(Math.sin(clamp(q, 0, 1) * Math.PI * n));
  return squash(-0.05 * (1 - h) * hold(q, 0.1) + 0.03 * h, h * high);
};

/** Every joint held within its reach. */
export function withinReach(P: Pose, motion: PetMotion, view: PetView) {
  const reach = motion.reach?.[view];
  for (const bone in reach) {
    const [least, most] = reach[bone as PetBone]!;
    P[bone as PetBone].r = clamp(P[bone as PetBone].r, least, most);
  }
}
