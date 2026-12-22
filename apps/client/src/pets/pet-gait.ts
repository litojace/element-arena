/**
 * How a pet gets about. Sproutling is a flier, all the time (owner, 6 Dec
 * 2026: "cho nó bay hẳn luôn với cử động riêng hợp với năng lực bay"): it
 * hovers over the ground even while its person stands, a little higher
 * while they go, with its own flutter (pet-rig.ts). Its shadow stays on the
 * ground under it, smaller and fainter the higher it is. Shellkin and
 * Quillpup walk on the ground always (Quillpup flew until 6 Dec: "nhím sao
 * mà bay đc", a hedgehog can't fly). By species (PETS[...].flies), never by
 * skin: a Legendary or Mythical skin's "float" makes a flier fly a little
 * higher.
 *
 * Shared by the Plaza (plaza/plaza-pets.ts), the battle (pet-follow.ts),
 * the Lobby (lobby-pet-rig.ts), the Shop's stage (screens/pet-stage-rig.ts)
 * and anything else that shows a pet. With Reduce motion a flier hovers at
 * a fixed height, without its bob.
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
  /** How high a flier hovers while its person stands (px: the Plaza's and the battle's). */
  hoverHeight: 6,
  /** How high it flies while they go. */
  height: 8,
  /** ...in a "float" skin (Legendary and Mythical): a little higher both. */
  floatHover: 8,
  floatHeight: 11,
  /** Its hover's bob (px). */
  hover: 2,
  /** How fast it rises to its height, and settles back to its hover (s). */
  rise: 0.12,
  fall: 0.35,
} as const;

/** It flies (PETS[...].flies). */
export const petFlies = (skin: PetSkin) => !!PETS[skin.species]?.flies;

/** How high it flies, by its skin (px). */
export const flightHeight = (skin: PetSkin) =>
  skin.motion === "float" ? PET_FLIGHT.floatHeight : PET_FLIGHT.height;
/** How high it hovers standing, by its skin (px). */
export const hoverHeight = (skin: PetSkin) =>
  skin.motion === "float" ? PET_FLIGHT.floatHover : PET_FLIGHT.hoverHeight;

/** Art units per px of a following pet (its box is 52 px × PET_FOLLOW_SCALE). */
export const PET_UNITS_PER_PX = 100 / (52 * PET_FOLLOW_SCALE);

/**
 * A trick's leap (a hop, a cheer) for this pet: a flier, already up,
 * bounces in its hover a little under half as high, so it stays in its
 * picture (the Lobby's and the Shop's canvases).
 */
export function trickLift(gait: PetGait | null | undefined, lift: number) {
  return gait?.flies ? lift * 0.45 : lift;
}

/**
 * How much of a pet's ground shadow (and its Mythic aura's glow) is left
 * at `lift` art units up: whole on the ground, shrinking and fading as it
 * rises, never under 0.4 (owner, 15 Dec: "lúc pet nhảy nhảy lên thì shadow
 * được thu nhỏ lại rồi to ra như thực tế"). Every place a pet stands reads
 * this one rule: the Lobby, the Shop and Pets stage, the Plaza and battle.
 */
export const petShade = (lift: number) =>
  Math.max(0.4, 1 - Math.max(0, lift) / 30);

/** A pet's flight, frame to frame: a flier always aloft, higher while its person goes. */
export class PetGait {
  /** 0 on the ground … 1 aloft (a flier: 1 once it is up). */
  air = 0;
  readonly flies: boolean;
  /** Its hover and its flight height (px). */
  readonly low: number;
  readonly height: number;
  /** 0 hovering … 1 flying along. */
  private pace = 0;
  private still = false;
  constructor(skin: PetSkin) {
    this.flies = petFlies(skin);
    this.low = hoverHeight(skin) * PET_FOLLOW_SCALE;
    this.height = flightHeight(skin) * PET_FOLLOW_SCALE;
    this.reset();
  }
  /**
   * One frame: `going`, its person is on the move. A walker stays on the
   * ground; a flier is up, and higher while they go. With Reduce motion a
   * flier hovers at its fixed height.
   */
  step(going: boolean, dt: number, reduced = false) {
    dt = Math.max(0, Math.min(dt, 0.25));
    this.still = reduced;
    if (!this.flies) {
      this.air = 0;
      this.pace = 0;
      return;
    }
    if (reduced) {
      this.air = 1;
      this.pace = 0;
      return;
    }
    this.air += (1 - this.air) * (1 - Math.exp(-dt / PET_FLIGHT.rise));
    const goal = going ? 1 : 0;
    this.pace +=
      (goal - this.pace) *
      (1 - Math.exp(-dt / (going ? PET_FLIGHT.rise : PET_FLIGHT.fall)));
  }
  /** Off the ground. */
  get airborne() {
    return this.air > 0.25;
  }
  /** How far along its flight is: 0 hovering … 1 flying along. */
  get flight() {
    return this.pace;
  }
  /** How high it is (px) at clock `t` (s): its hover bobs, but with Reduce motion. */
  lift(t: number) {
    if (!this.air) return 0;
    const h = this.low + (this.height - this.low) * this.pace;
    const bob = this.still
      ? 0
      : Math.sin(t * 2.4) * PET_FLIGHT.hover * PET_FOLLOW_SCALE;
    return this.air * (h + bob);
  }
  /** Its squash this frame (a flier never lands): none. */
  squash() {
    return { sx: 1, sy: 1 };
  }
  /** As it should be at once (a teleport, a new round): a flier already up. */
  reset() {
    this.air = this.flies ? 1 : 0;
    this.pace = 0;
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
