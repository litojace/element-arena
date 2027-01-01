/**
 * How a villager holds itself in a pet's trick, in a comic. In the game a
 * trick is over in a second; a comic's page stays up for as long as it is
 * read, and a move held there (`holds`) goes on. So it leaves the ground once,
 * as it begins, and then goes on with its feet on the floor (owner, 25 Dec:
 * Puddle, a turtle, waved in one endless hop, high over its own shadow).
 */
import type { PetSkin } from "../../../../../../packages/shared/src/pets";
import type { PetLayerName } from "../../../pets/pet-art";
import type { PetPart } from "../../../pets/pet-paint";
import {
  IDENTITY,
  PET_TRICK_SECONDS,
  trickPose,
  type Mat,
  type PetAnimator,
  type PetTrick,
} from "../../../pets/pet-rig";

/** The whole pet: how high it is (art units), its lean and its stretch. */
export type PetStance = ReturnType<typeof trickPose>;

/** On its feet: no hop, lean or squash. */
export const STANDING: PetStance = { lift: 0, tilt: 0, sx: 1, sy: 1 };

/** How high its hop is, of the game's: a turtle's is low and heavy. */
const SPRING: Partial<Record<PetSkin["species"], number>> = { shellkin: 0.35 };

/** A dance: one hop (art units, seconds), and a sway (radians, a second). */
const DANCE = { hop: 5, seconds: 0.45, sway: 0.06, speed: 3.5 };

/** `species` in `trick`, `seconds` after it began, `p` (0-1) through it. */
export function petStance(
  species: PetSkin["species"],
  trick: PetTrick,
  seconds: number,
  p: number,
): PetStance {
  const spring = SPRING[species] ?? 1;
  if (trick === "dance") {
    const up = Math.min(1, seconds / DANCE.seconds);
    return {
      ...STANDING,
      lift: DANCE.hop * spring * Math.sin(up * Math.PI),
      tilt: DANCE.sway * Math.sin(seconds * DANCE.speed),
    };
  }
  if (seconds >= PET_TRICK_SECONDS[trick]) return STANDING;
  const pose = trickPose(trick, p, seconds, species);
  return { ...pose, lift: pose.lift * spring };
}

/** A turtle's front flipper up to wave: how far, and how far to and fro
 *  (radians). */
const FLIPPER = { up: 1.1, wag: 0.3 };
const LEGS = ["footL", "footR", "legBL", "legBR"] as const;

/**
 * A wave that goes on once the hop is over (`p` 0-1 through this round): the
 * game's tucks the feet up and paddles, for a leap. On the floor every foot
 * is down but a turtle's near front flipper, which waves.
 */
export function waveOnItsFeet(
  bones: PetAnimator["pose"],
  species: PetSkin["species"],
  p: number,
) {
  for (const leg of LEGS) Object.assign(bones[leg], { x: 0, y: 0, r: 0 });
  if (species !== "shellkin") return;
  const up = Math.min(1, p * 5, (1 - p) * 5);
  bones.footL.r = up * (FLIPPER.up + FLIPPER.wag * Math.sin(p * Math.PI * 4));
}

const FEET: ReadonlySet<PetLayerName> = new Set(LEGS);

/**
 * One who leans as it stands: everything over its feet turns about its hips,
 * `radians` in the art, and its feet stay flat on the floor. (Turned whole,
 * one foot of a pet asleep on its feet hung in the air: 31 Dec.) What moves
 * each layer more; undefined if it stands upright.
 */
export function leanOnFeet(
  parts: readonly Pick<PetPart, "layer" | "x" | "y" | "w">[],
  radians: number,
): ((layer: PetLayerName) => Mat) | undefined {
  const feet = parts.filter((part) => FEET.has(part.layer));
  if (!radians || !feet.length) return undefined;
  const x = feet.reduce((sum, f) => sum + f.x + f.w / 2, 0) / feet.length,
    y = Math.min(...feet.map((f) => f.y));
  const c = Math.cos(radians),
    s = Math.sin(radians);
  const leant: Mat = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
  return (layer) => (FEET.has(layer) ? IDENTITY : leant);
}

/** How far a turtle lets its shell down to sit, art units: its rim comes to
 *  rest on the ground, its feet out from under it. */
const SHELL_DOWN = 8;

/** Sits down: a turtle on its belly. (No comic has another one sit.) */
export function sitDown(
  bones: PetAnimator["pose"],
  species: PetSkin["species"],
) {
  if (species === "shellkin") bones.body.y += SHELL_DOWN;
}
