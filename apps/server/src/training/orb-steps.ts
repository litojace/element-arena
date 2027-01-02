import {
  CHARACTERS,
  fullHealthOf,
  RULES,
  TRAINING_RIVAL,
  type Ability,
  type Orb,
  type TrainingSpot,
  type Vec,
} from "../../../../packages/shared/src/index.js";
import type { StepRules } from "./lesson.js";

/*
 * The training's two orbs (docs/onboarding.md): one hit takes some of the
 * player's health, the green orb gives it back, and the gold one fills the
 * ultimate. Real orbs, picked up by the match's own rule; only when and
 * where they come is the lesson's.
 */

/** Her one hit leaves the player this share of their health, never less. */
export const HURT_TO = 0.6;
/** The ultimate's meter just before the gold orb, which fills it. */
export const BEFORE_ORB = RULES.ultMax - RULES.orbEnergy;
/** The light round an orb. */
const LIGHT = 42;
/** A phone's picture shows an orb this far above or below its player. */
const IN_SIGHT = 270;
/** An orb this near would be taken as it comes. */
const STOOD_ON = 90;
/** What the orb did, and its line, are read this long. */
const HEALED_FOR = 3;
/** Shots that miss: after this long the hit lands all the same. */
const HIT_BY = 5;
/** Between the hit and the orb; then the orb is seen before time stops. */
const ORB_AFTER = 0.7,
  STOP_AFTER = 0.5;

const { basic } = CHARACTERS[TRAINING_RIVAL];
/** Quick enough to land, with no slowness after it: the player has to walk.
 *  How much it takes is the room's to say (TrainingArena.damageLimit). */
const HURTING_SHARD: Ability = {
  ...basic,
  speed: 620,
  duration: 1.2,
  damage: 200,
  status: undefined,
};

export type OrbKind = NonNullable<Orb["kind"]>;

/** The orb of a step: where it is, and when it came and went. */
export class LessonOrb {
  /** Its place, known before it comes: the rival makes room. */
  place?: Vec;
  private kind?: OrbKind;
  private since = 0;
  private takenAt?: number;
  hurtAt?: number;
  /** Where the last one was: the next comes at the other spot. */
  private last?: Vec;

  clear() {
    this.place = this.kind = this.takenAt = this.hurtAt = undefined;
  }
  /** It comes, at the place chosen. */
  put(kind: OrbKind, now: number): Vec {
    this.kind = kind;
    this.since = now;
    return (this.last = this.place!);
  }
  take(now: number) {
    if (!this.kind) return;
    this.place = this.kind = undefined;
    this.takenAt = now;
  }
  get out() {
    return !!this.kind;
  }
  get taken() {
    return this.takenAt !== undefined;
  }
  /** Since it came. */
  outFor = (now: number) => (this.kind ? now - this.since : -1);
  /** Since it was taken (-1: not yet). */
  takenFor = (now: number) =>
    this.takenAt === undefined ? -1 : now - this.takenAt;
  /** The walk to it, as the snapshot gives it. */
  get spot(): TrainingSpot | undefined {
    const { place, kind } = this;
    return place && kind && { x: place.x, y: place.y, r: LIGHT, orb: kind };
  }
  /** Of a court's spots the first, as in a duel, then the other one; where
   *  that is out of sight the nearest (but never under the player). */
  choose(spots: readonly Vec[], me: Vec) {
    const far = (s: Vec) => Math.hypot(s.x - me.x, s.y - me.y),
      near = [...spots].sort((a, b) => far(a) - far(b)),
      { last } = this;
    const wanted = last
      ? near.find((s) => Math.hypot(s.x - last.x, s.y - last.y) > 1)
      : spots[0];
    const fits =
      wanted &&
      (Math.abs(wanted.y - me.y) <= IN_SIGHT || far(near[0]) < STOOD_ON);
    const { x, y } = fits ? wanted : near[0];
    this.place = { x, y };
  }
}

export const healStep: StepRules = {
  before: (l) => {
    if (l.orb.taken || l.orb.out) return;
    const { time } = l.arena;
    const most = fullHealthOf(l.me, l.arena.mode, 2) * HURT_TO;
    if (l.me.hp > most + 1) {
      if (l.age > HIT_BY) l.arena.damage(l.me, most, l.rival.id, HURTING_SHARD);
      else if (l.age > 0.6 && l.rivalNear() && l.seesPlayer())
        l.throwShard(1.5, l.me, HURTING_SHARD);
      return;
    }
    if (l.orb.hurtAt === undefined) {
      l.orb.hurtAt = time;
      l.placeOrb();
    }
    l.chargeTo(BEFORE_ORB);
    if (time - l.orb.hurtAt > ORB_AFTER) l.putOrb("heal");
  },
  stop: (l) => l.orb.outFor(l.arena.time) > STOP_AFTER,
  done: (l) => l.orb.takenFor(l.arena.time) > HEALED_FOR,
};

export const chargeStep: StepRules = {
  begin: (l) => {
    l.chargeTo(BEFORE_ORB);
    l.putOrb("energy");
  },
  done: (l) => l.orb.taken,
};
