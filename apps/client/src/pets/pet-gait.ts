/**
 * How a pet gets about (owner, 5 Dec 2026): Sproutling flies while its
 * person moves and lands when they stop; Shellkin and Quillpup walk on the
 * ground always (Quillpup flew until 6 Dec: "nhím sao mà bay đc", a
 * hedgehog can't fly). On the ground its feet stand on its shadow; in the air its
 * shadow stays on the ground, smaller, under it. By species (PETS[...].flies),
 * never by skin: a Legendary or Mythical skin's "float" makes a flier fly a
 * little higher, and stands on the ground like any other when it lands.
 *
 * Shared by the Plaza (plaza/plaza-pets.ts), the battle (pet-follow.ts) and
 * anything else that shows a pet following someone. With Reduce motion a
 * pet never leaves the ground.
 */
import { PETS, type PetSkin } from "../../../../packages/shared/src/pets";

/**
 * The size of a pet following someone (the Plaza, a match), against what it
 * was (owner, 5 Dec 2026: "giảm kích cỡ pet đi theo tướng xuống 1 tí xíu
 * để tiết kiệm space"). Its shadow, flight and steps scale with it. The
 * Shop's stage shows it at its own size.
 */
export const PET_FOLLOW_SCALE = 0.85;

export const PET_FLIGHT = {
  /** How high a flier flies (px: the Plaza's and the battle's). */
  height: 8,
  /** ...in a "float" skin (Legendary and Mythical). */
  floatHeight: 11,
  /** Its hover's bob while aloft (px). */
  hover: 2,
  /** How fast it rises and settles (s, time constants). */
  rise: 0.12,
  fall: 0.2,
  /** Its person stood this long (s) before it lands: a pause mid-walk doesn't. */
  landAfter: 0.3,
  /** The squash as it touches down, and the crouch as it springs up (s). */
  touch: 0.24,
  spring: 0.16,
} as const;

/** It flies while its person moves (PETS[...].flies). */
export const petFlies = (skin: PetSkin) => !!PETS[skin.species]?.flies;

/** How high it flies, by its skin (px). */
export const flightHeight = (skin: PetSkin) =>
  skin.motion === "float" ? PET_FLIGHT.floatHeight : PET_FLIGHT.height;

/** A pet's flight, frame to frame: up while its person goes, down when they stop. */
export class PetGait {
  /** 0 on the ground … 1 aloft. */
  air = 0;
  readonly flies: boolean;
  readonly height: number;
  private aloft = false;
  private stillT = 0;
  /** Seconds since it last touched down, and since it last sprang up. */
  private touchT = 9;
  private springT = 9;
  constructor(skin: PetSkin) {
    this.flies = petFlies(skin);
    this.height = flightHeight(skin) * PET_FOLLOW_SCALE;
  }
  /**
   * One frame: `going`, its person is on the move. A walker, or with Reduce
   * motion, stays on the ground.
   */
  step(going: boolean, dt: number, reduced = false) {
    dt = Math.max(0, Math.min(dt, 0.25));
    if (!this.flies || reduced) {
      this.air = 0;
      this.aloft = false;
      this.stillT = 0;
      return;
    }
    this.stillT = going ? 0 : this.stillT + dt;
    const aloft = going || (this.aloft && this.stillT < PET_FLIGHT.landAfter);
    if (aloft && !this.aloft && this.air < 0.05) this.springT = 0;
    this.aloft = aloft;
    const before = this.air;
    this.air +=
      ((aloft ? 1 : 0) - this.air) *
      (1 - Math.exp(-dt / (aloft ? PET_FLIGHT.rise : PET_FLIGHT.fall)));
    // Down: its feet meet the ground (and it squashes a little).
    if (!aloft && this.air < 0.04) {
      if (before >= 0.04) this.touchT = 0;
      this.air = 0;
    }
    this.touchT += dt;
    this.springT += dt;
  }
  /** Off the ground, or on its way up or down. */
  get airborne() {
    return this.air > 0.25;
  }
  /** How high it is (px) at clock `t` (s): its hover bobs only aloft. */
  lift(t: number) {
    if (!this.air) return 0;
    return (
      this.air *
      (this.height + Math.sin(t * 2.4) * PET_FLIGHT.hover * PET_FOLLOW_SCALE)
    );
  }
  /**
   * Its squash this frame, from its feet: down as it touches down, a quick
   * crouch as it springs up. (1, 1) the rest of the time.
   */
  squash() {
    const land =
      this.touchT < PET_FLIGHT.touch
        ? Math.sin((this.touchT / PET_FLIGHT.touch) * Math.PI) * 0.12
        : 0;
    const crouch =
      this.springT < PET_FLIGHT.spring
        ? Math.sin((this.springT / PET_FLIGHT.spring) * Math.PI) * 0.08
        : 0;
    const k = land + crouch;
    return { sx: 1 + k * 0.6, sy: 1 - k };
  }
  /** Back on the ground at once (a teleport, a new round). */
  reset() {
    this.air = 0;
    this.aloft = false;
    this.stillT = 0;
    this.touchT = this.springT = 9;
  }
}

/**
 * How high it is off the ground this frame (px), on the ground or flying.
 * Moving part by part (`stepping`), it walks on its feet: its body breathes
 * and bobs by itself (pet-rig.ts) and its feet stay on its shadow. As one
 * picture (Low graphics, a far crowd), a little bounce stands for its
 * steps: a flier's springy, a walker's (Shellkin) a plod. A flier's "hop"
 * skin hops now and then as it stands; a walker never leaves the ground.
 */
export function petLift(
  skin: PetSkin,
  moving: boolean,
  t: number,
  stepping = false,
  gait?: PetGait,
) {
  const flies = petFlies(skin);
  const air = gait?.air ?? 0;
  let ground = 0;
  if (moving) {
    if (!stepping) ground = Math.abs(Math.sin(t * 11)) * (flies ? 4 : 1.2);
  } else if (flies && skin.motion === "hop")
    ground = Math.max(0, Math.sin(t * 3.2)) ** 3 * 5;
  return (gait?.lift(t) ?? 0) + ground * PET_FOLLOW_SCALE * (1 - air);
}
