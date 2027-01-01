/**
 * A pet with a mind of its own (owner, 4 Dec: "pet sẽ thông minh, tướng
 * đứng yên sau 1 chút thì nó sẽ di chuyển cử động làm trò xung quanh"),
 * but a well-behaved one (owner, 4 Dec: "đứng ngoan ngoãn hơn xong rồi lâu
 * lâu làm những hành động cute tương tác với xung quanh"): it stays at its
 * person's heel, breathing, blinking and looking about (pet-rig.ts), and
 * only now and then, after a good while still, goes on a little errand of
 * its own. Most errands are a few steps to a spot nearby, where it sniffs
 * the ground or does something cute (a hop, a giggle, now and then a
 * little dance or a spin), then it walks back to heel and sits a while
 * again. Some it does right at heel, looking up at its person. The moment
 * its person moves, it trots back to their heel.
 *
 * Only where to go and what to do, in the caller's own units (Plaza px or
 * world px): the Plaza (plaza-pets.ts) and the battle (pet-follow.ts) move
 * and draw it. Seeded per pet, so two pets never wander in step.
 */
import type { PetSpecies } from "../../../../packages/shared/src/pets";
import { PET_TRICK_SECONDS, trickSeconds, type PetTrick } from "./pet-rig";

export interface PetRoamOptions {
  /** Seconds its person stands still before its first errand. */
  after: number;
  /** Seconds it then sits at heel between errands (from, to). */
  rest: readonly [number, number];
  /** How near and how far from its person it wanders (units). */
  near: number;
  far: number;
  /** Its strolling pace (units a second). */
  speed: number;
  /** Ground perspective: how much shorter distances up and down look. */
  depth: number;
}
/** What it does this frame while it is on an errand. */
export interface PetRoamStep {
  /** Where it strolls to (at its spot, or back to where it set off). */
  x: number;
  y: number;
  /** Strolling there (false: standing at its spot). */
  walking: boolean;
  /** A trick to start now (once per errand at most). */
  trick: PetTrick | null;
  /** Standing, it turns to look at its person. */
  faceOwner: boolean;
}

/**
 * What it does on an errand, and how often (weights): mostly a sniff at
 * the ground or something small and cute; a dance or a spin now and then.
 * Never a heart, which is for friends.
 */
const OWN_TRICKS: readonly [PetTrick, number][] = [
  ["sniff", 4],
  ["giggle", 2],
  ["hop", 2],
  ["dance", 1],
  ["spin", 1],
];
/** Of its errands, this share it does at heel, without a step. */
const AT_HEEL = 0.35;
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

type Leg = "out" | "there" | "back";

export class PetRoam {
  /** Seconds its person has stood still. */
  stillT = 0;
  /** On an errand now (its person has stood still long enough). */
  active = false;
  private ox = NaN;
  private oy = NaN;
  /** Seconds until its next errand (counted while its person stands). */
  private nextIn: number;
  private leg: Leg = "out";
  private spot = { x: 0, y: 0 };
  /** Where it set off from (its heel), to walk back to. */
  private home = { x: 0, y: 0 };
  /** Seconds left at its spot, and on its way. */
  private wait = 0;
  private walkT = 0;
  private trickDone = false;
  private rnd: () => number;
  constructor(
    readonly o: PetRoamOptions,
    seed = 1,
    /** Whose moves it does on its errands (their length). */
    private readonly species?: PetSpecies,
  ) {
    let s = (Math.abs(seed) * 2246822519) >>> 0 || 7;
    this.rnd = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
    this.nextIn = o.after;
  }
  /** Back to its person's heel (a teleport, a new round, reduced motion). */
  reset() {
    this.stillT = 0;
    this.active = false;
    this.nextIn = this.o.after;
    this.ox = this.oy = NaN;
  }
  /**
   * One frame: its person at (ox, oy), the pet at (px, py). Returns where
   * to go and what to do while it is on an errand, or null: stay at its
   * person's heel. `busy`: a trick (a tap, an emote) is under way; it
   * waits for it.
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
      this.nextIn = this.o.after;
      return null;
    }
    this.stillT += dt;
    if (!this.active) {
      // At heel, good as gold, until its next errand (not mid-trick).
      if (!busy) this.nextIn -= dt;
      if (this.nextIn > 0 || busy) return null;
      this.begin(ox, oy, px, py, free);
    }
    let trick: PetTrick | null = null;
    if (this.leg !== "there") {
      const to = this.leg === "out" ? this.spot : this.home;
      this.walkT += dt;
      // There, or stuck against something solid: it stops here instead.
      if (Math.hypot(to.x - px, to.y - py) < 2.5 || this.walkT > 4) {
        if (this.leg === "back") return this.finish();
        this.leg = "there";
        this.wait = 1.6 + this.rnd() * 1.4;
        this.trickDone = false;
      }
    }
    if (this.leg === "there") {
      if (!busy) this.wait -= dt;
      if (!this.trickDone && !busy) {
        this.trickDone = true;
        trick = this.pickTrick();
        // Long enough to finish it before it heads back.
        this.wait = Math.max(
          this.wait,
          (this.species
            ? trickSeconds(trick, this.species)
            : PET_TRICK_SECONDS[trick]) + 0.4,
        );
      }
      if (this.wait <= 0 && !busy) {
        // Done: back to heel, or (an errand at heel) just sit again.
        if (Math.hypot(this.home.x - px, this.home.y - py) < 2.5)
          return this.finish();
        this.leg = "back";
        this.walkT = 0;
      }
    }
    const to = this.leg === "back" ? this.home : this.spot;
    return {
      x: to.x,
      y: to.y,
      walking: this.leg !== "there",
      trick,
      faceOwner: this.leg === "there",
    };
  }
  /**
   * Something solid in its way: it stops where it is, as if it had got
   * there (and, on its way back, sits there till its person moves).
   */
  halt() {
    if (!this.active || this.leg === "there") return;
    this.walkT = Infinity;
  }
  /** An errand begins: where to, or (now and then) right at heel. */
  private begin(
    ox: number,
    oy: number,
    px: number,
    py: number,
    free?: PetGround,
  ) {
    this.active = true;
    this.home = { x: px, y: py };
    this.walkT = 0;
    this.leg = "out";
    this.spot =
      this.rnd() < AT_HEEL ? { x: px, y: py } : this.pick(ox, oy, px, py, free);
  }
  /** Back at heel: a good long sit before the next errand. */
  private finish() {
    this.active = false;
    const [a, b] = this.o.rest;
    this.nextIn = a + this.rnd() * (b - a);
    return null;
  }
  private pickTrick(): PetTrick {
    const total = OWN_TRICKS.reduce((n, [, w]) => n + w, 0);
    let r = this.rnd() * total;
    for (const [trick, w] of OWN_TRICKS) if ((r -= w) < 0) return trick;
    return OWN_TRICKS[0]![0];
  }
  /**
   * Its spot: round its person, often on the far side from where it stands
   * now (so its errands go round them), clear of their body and on open
   * ground (`free`). With none to be found in a few tries (a corner), it
   * stays where it is.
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
      return { x: ox + dx, y: oy + dy };
    }
    return { x: px, y: py };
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
