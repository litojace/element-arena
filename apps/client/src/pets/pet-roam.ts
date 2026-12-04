/**
 * A pet with a mind of its own (owner, 4 Dec: "pet sẽ thông minh, tướng
 * đứng yên sau 1 chút thì nó sẽ di chuyển cử động làm trò xung quanh"):
 * once its person has stood still for a moment, it stops waiting at their
 * heel and potters about them. It strolls to a spot nearby, stops, and
 * there looks back at its person, or does a trick (a hop, a spin, a little
 * dance, a giggle, a cheer); then it picks another spot. The moment its
 * person moves, it trots back to their heel.
 *
 * Only where to go and what to do, in the caller's own units (Plaza px or
 * world px): the Plaza (plaza-pets.ts) and the battle (pet-follow.ts) move
 * and draw it. Seeded per pet, so two pets never wander in step.
 */
import type { PetTrick } from "./pet-rig";

export interface PetRoamOptions {
  /** Seconds its person stands still before it starts to roam. */
  after: number;
  /** How near and how far from its person it wanders (units). */
  near: number;
  far: number;
  /** Its strolling pace (units a second). */
  speed: number;
  /** Ground perspective: how much shorter distances up and down look. */
  depth: number;
}
/** What it does this frame while it roams. */
export interface PetRoamStep {
  /** Where it strolls to. */
  x: number;
  y: number;
  /** Strolling there (false: standing at its spot). */
  walking: boolean;
  /** A trick to start now (once per spot at most). */
  trick: PetTrick | null;
  /** Standing, it turns to look at its person. */
  faceOwner: boolean;
}

/** The tricks it does on its own: playful, never a hug. */
const OWN_TRICKS: readonly PetTrick[] = [
  "hop",
  "spin",
  "dance",
  "giggle",
  "cheer",
];
/** Its person moved further than this (units) in a frame: not still. */
const STILL_EPS = 0.6;
/** Ground the pet may stand on (not inside a wall, a house, the pond). */
export type PetGround = (x: number, y: number) => boolean;

/**
 * A spot clear of its person's body: well to their side, or clearly in
 * front of their feet. Straight behind them it would hide behind them;
 * just in front, it would stand on their feet.
 */
export function clearOfOwner(
  o: PetRoamOptions,
  dx: number,
  dy: number,
): boolean {
  return Math.abs(dx) >= o.near * 0.9 || dy >= o.far * o.depth * 0.6;
}

export class PetRoam {
  /** Seconds its person has stood still. */
  stillT = 0;
  /** Roaming (its person has stood still long enough). */
  active = false;
  private ox = NaN;
  private oy = NaN;
  private spot: { x: number; y: number } | null = null;
  /** Seconds left at its spot, and on its way to it. */
  private wait = 0;
  private walkT = 0;
  private arrived = false;
  private trickDone = false;
  private rnd: () => number;
  constructor(
    readonly o: PetRoamOptions,
    seed = 1,
  ) {
    let s = (Math.abs(seed) * 2246822519) >>> 0 || 7;
    this.rnd = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }
  /** Back to its person's heel (a teleport, a new round, reduced motion). */
  reset() {
    this.stillT = 0;
    this.active = false;
    this.spot = null;
    this.ox = this.oy = NaN;
  }
  /**
   * One frame: its person at (ox, oy), the pet at (px, py). Returns where
   * to go and what to do while it roams, or null: follow its person.
   * `busy`: a trick (a tap, an emote) is under way; it waits for it.
   */
  step(
    ox: number,
    oy: number,
    px: number,
    py: number,
    dt: number,
    busy = false,
    free?: PetGround,
  ): PetRoamStep | null {
    const moved =
      !Number.isFinite(this.ox) ||
      Math.hypot(ox - this.ox, oy - this.oy) > STILL_EPS;
    this.ox = ox;
    this.oy = oy;
    if (moved) {
      this.stillT = 0;
      this.active = false;
      this.spot = null;
      return null;
    }
    this.stillT += dt;
    if (!this.active) {
      if (this.stillT < this.o.after) return null;
      this.active = true;
      this.spot = null;
    }
    if (!this.spot) this.pick(ox, oy, px, py, free);
    const spot = this.spot!;
    const d = Math.hypot(spot.x - px, spot.y - py);
    if (!this.arrived) {
      this.walkT += dt;
      // There, or stuck against something solid: stop here instead.
      if (d < 2.5 || this.walkT > 4) {
        this.arrived = true;
        this.wait = 0.9 + this.rnd() * 1.8;
        this.trickDone = this.rnd() >= 0.5;
      }
    }
    let trick: PetTrick | null = null;
    if (this.arrived) {
      if (!busy) this.wait -= dt;
      if (!this.trickDone && !busy && this.wait < 0.8) {
        this.trickDone = true;
        trick = OWN_TRICKS[Math.floor(this.rnd() * OWN_TRICKS.length)];
      }
      if (this.wait <= 0 && !busy) this.pick(ox, oy, px, py, free);
    }
    return {
      x: this.spot!.x,
      y: this.spot!.y,
      walking: !this.arrived,
      trick,
      faceOwner: this.arrived,
    };
  }
  /**
   * Something solid in its way: it stops where it is, as if it had got
   * there (and picks another spot after its wait).
   */
  halt() {
    if (!this.spot || this.arrived) return;
    this.walkT = Infinity;
  }
  /**
   * The next spot: round its person, on the far side from where it stands
   * now about half the time (so it circles rather than jitters), clear of
   * their body and on open ground (`free`). With none to be found in a few
   * tries (a corner), it stays where it is.
   */
  private pick(
    ox: number,
    oy: number,
    px: number,
    py: number,
    free?: PetGround,
  ) {
    const { near, far, depth } = this.o;
    const here = Math.atan2((py - oy) / depth, px - ox);
    let spot = { x: px, y: py };
    for (let i = 0; i < 8; i++) {
      const swing =
        this.rnd() < 0.5
          ? Math.PI * (0.6 + this.rnd() * 0.8)
          : (this.rnd() - 0.5) * Math.PI * 0.9;
      const a = here + swing;
      const r = near + this.rnd() * (far - near);
      const dx = Math.cos(a) * r,
        dy = Math.sin(a) * r * depth;
      if (!clearOfOwner(this.o, dx, dy)) continue;
      if (free && !free(ox + dx, oy + dy)) continue;
      spot = { x: ox + dx, y: oy + dy };
      break;
    }
    this.spot = spot;
    this.arrived = false;
    this.walkT = 0;
  }
}

/**
 * Move (x, y) toward (tx, ty) at a stroll: `speed` units a second at most,
 * slowing over its last few units. Returns the new point.
 */
export function stroll(
  x: number,
  y: number,
  tx: number,
  ty: number,
  speed: number,
  dt: number,
) {
  const dx = tx - x,
    dy = ty - y,
    d = Math.hypot(dx, dy);
  if (d < 1e-3) return { x: tx, y: ty };
  const step = Math.min(d, Math.min(speed, d * 5) * Math.max(0, dt));
  return { x: x + (dx / d) * step, y: y + (dy / d) * step };
}
