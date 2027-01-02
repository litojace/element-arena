import {
  blankInput,
  CHARACTERS,
  DISABLING_STATUSES,
  fullHealthOf,
  TRAINING_RIVAL,
  TRAINING_STEPS,
  trainingAction,
  ULT_SLOT,
  type Ability,
  type Fighter,
  type Input,
  type TrainingStepId,
  type Vec,
  type WayOut,
  RULES,
} from "../../../../packages/shared/src/index.js";
import type { TrainingArena } from "./training-arena.js";
import { chargeStep, healStep, LessonOrb, type OrbKind } from "./orb-steps.js";
import { findWayOut } from "./way-out.js";

/*
 * What happens in a training match, step by step (docs/onboarding.md): when
 * time stops, when a step is learned, and what the rival does meanwhile. The
 * room itself (training-arena.ts) stops and starts time; this file only
 * says when. Every step has a way on that needs nothing of the player but
 * the press it waits for, so nobody is stuck.
 */

/** The light to walk to, on Lily Marsh's clear middle lane. The walk goes
 *  left, and the rival comes from there: a phone's skill buttons cover the
 *  right of the court. */
export const TRAINING_SPOT = { x: 800, y: 450, r: 70 };
export const TRAINING_START: Vec = { x: 1020, y: 450 };
const RIVAL_START: Vec = { x: 150, y: 450 };
/** How far off an orb of the player's she keeps: her name stays off it. */
const RIVAL_CLEAR = 210;
/** Her name and health, above her feet, and the room they want. */
const RIVAL_NAME = { up: 75, clear: 75 };
/** Between the two orbs, this far to the side of the walk. */
const RIVAL_ASIDE = 145;
/** In the last fight she keeps to this band below the player: higher up her
 *  name would be under the line at the top. */
const RIVAL_BAND = { from: 10, to: 80 };
/** How far off the rival stands. */
const RIVAL_GAP = 250;
/** Closer than this (the player dashed up to her), she steps back. */
const RIVAL_CLOSE = 180;
/** Time is stopped with this much left before the Bloom goes off. */
export const BLOOM_LEFT = 0.3;
/** Shots that die on the curtain: the one in the air, then three in a row. */
const CURTAIN_SHOTS = 4;
/** She throws those this often (seconds): all of them while it burns. */
const CURTAIN_EVERY = 0.6;

const RIVAL = CHARACTERS[TRAINING_RIVAL];
const BLOOM = RIVAL.skills.find((a) => a.id === "frost-bloom")!;
/** Her basic, slow enough to be seen coming. */
const SLOW_SHARD: Ability = { ...RIVAL.basic, speed: 380, duration: 2 };

/** One step's rules. Times are seconds of the room's clock. */
export interface StepRules {
  /** Once, as the step begins (again after a lost connection). */
  begin?(l: Lesson): void;
  /** Every tick until the press: sets the scene. */
  before?(l: Lesson): void;
  /** Every tick after the press: shows what it did. */
  after?(l: Lesson): void;
  /** Stop time now and wait for the step's action? */
  stop?(l: Lesson): boolean;
  /** Learned: on to the next. */
  done(l: Lesson): boolean;
  /** Learned already, by playing: the step never stops. */
  known?(l: Lesson): boolean;
}

/** A skill: a moment to settle, the stop, the press, a look at the hit. */
const skillStep = (slot: number, look: number): StepRules => {
  const id = CHARACTERS.pyranda.skills[slot].id;
  return {
    begin: (l) => l.ready(slot),
    stop: (l) => l.age > 0.5 && l.rivalNear(),
    done: (l) => l.pressedFor > 2.8 || (l.hits(id) > 0 && l.pressedFor > look),
    known: (l) => l.hits(id) > 0,
  };
};

const RULES_OF: Record<TrainingStepId, StepRules> = {
  move: {
    done: (l) =>
      Math.hypot(l.me.x - TRAINING_SPOT.x, l.me.y - TRAINING_SPOT.y) <
        TRAINING_SPOT.r ||
      // Lost on the way, but walking: that is what it teaches.
      (l.age > 12 && l.walked > 150),
  },
  attack: {
    stop: (l) => l.age > 0.3 && l.rivalNear(),
    done: (l) => l.hits(CHARACTERS.pyranda.basic.id) >= 3 || l.pressedFor > 8,
    known: (l) => l.hits(CHARACTERS.pyranda.basic.id) >= 3,
  },
  // The Mortar has to follow while the coals still toast: a short look.
  coals: skillStep(1, 0.9),
  mortar: skillStep(0, 1.6),
  curtain: {
    begin: (l) => l.ready(2),
    before: (l) => {
      // Raised before time stopped for it: that was the press.
      if (l.curtain()) l.pressed();
      else if (l.age > 0.9 && l.rivalNear() && !l.shard()) l.throwShard(2);
    },
    // She goes on shooting, at the fire itself: wherever the player walks
    // to, the shots die on it.
    after: (l) => {
      const fire = l.curtain();
      if (fire && l.blockedShots < CURTAIN_SHOTS)
        l.throwShard(CURTAIN_EVERY, fire);
    },
    stop: (l) => {
      const shard = l.shard();
      // Dodged every one, or out of sight: teach the button all the same.
      if (!shard) return l.age > 8;
      return Math.hypot(shard.x - l.me.x, shard.y - l.me.y) < 190;
    },
    done: (l) =>
      (l.blockedShots >= CURTAIN_SHOTS && l.sinceBlocked > 0.35) ||
      l.pressedFor > 4,
  },
  dash: {
    begin: (l) => l.ready("dash"),
    before: (l) => l.bloomAgain(),
    stop: (l) => {
      const left = l.bloomLeft();
      return left !== undefined && left <= BLOOM_LEFT && l.inBloom();
    },
    // Caught three times: enough, on with the fight.
    done: (l) =>
      l.blooms.dodged || (l.blooms.cast > 2 && l.blooms.zone === undefined),
  },
  heal: healStep,
  charge: chargeStep,
  ultimate: {
    begin: (l) => l.ready(ULT_SLOT),
    // Full since the orb: pressed before time stopped for it counts.
    before: (l) => {
      if (l.me.ult! < RULES.ultMax / 2) l.pressed();
    },
    stop: (l) => l.age > 1.1 && l.rivalNear(),
    done: (l) => l.pressedFor > 3,
    known: (l) => l.hits(CHARACTERS.pyranda.skills[ULT_SLOT].id) > 0,
  },
  finish: {
    begin: (l) => {
      for (let slot = 0; slot < ULT_SLOT; slot++) l.ready(slot);
      l.ready("dash");
      // Her second wind: a whole fight, long enough to see an orb come.
      l.rival.hp = fullHealthOf(l.rival, l.arena.mode, 2);
      // From here on orbs come as in a duel, the first as soon.
      l.arena.nextOrb = l.arena.time + RULES.orbFirstPvp;
    },
    before: (l) => {
      if (l.age > 2) l.throwShard(2.6);
    },
    // The round ends when the rival falls; she gives up after this long.
    done: (l) => l.age > 40,
  },
};

export class Lesson {
  step = 0;
  /** Time stands still until the step's action is pressed. */
  waiting = false;
  /** Her shots that died on the player's curtain in this step. */
  blockedShots = 0;
  /** Which way to dash, while time stands still for it. */
  way?: WayOut;
  walked = 0;
  blooms: {
    cast: number;
    zone?: number;
    /** When the Bloom went off; the next comes a moment later. */
    over: number;
    dodged: boolean;
  } = { cast: 0, over: 0, dodged: false };
  /** The orb to walk to, in the two steps about them. */
  readonly orb = new LessonOrb();
  private startedAt = 0;
  private pressedAt?: number;
  private blockedAt = -Infinity;
  private threwAt = -Infinity;
  private landed = new Map<string, number>();
  private last: Vec;

  constructor(
    readonly arena: TrainingArena,
    from: number,
  ) {
    this.last = { ...TRAINING_START };
    Object.assign(this.me, from ? TRAINING_SPOT_AT : TRAINING_START);
    Object.assign(
      this.rival,
      from ? { x: TRAINING_SPOT.x - RIVAL_GAP, y: 450 } : RIVAL_START,
    );
    this.begin(from);
  }
  get me(): Fighter {
    return this.arena.players[0];
  }
  get rival(): Fighter {
    return this.arena.players[1];
  }
  get id(): TrainingStepId | undefined {
    return TRAINING_STEPS[this.step]?.id;
  }
  /** Seconds since the step began; since its action was pressed (-1: not). */
  get age() {
    return this.arena.time - this.startedAt;
  }
  get pressedFor() {
    return this.pressedAt === undefined ? -1 : this.arena.time - this.pressedAt;
  }
  hits = (abilityId: string) => this.landed.get(abilityId) ?? 0;
  /** A hit of the player's reached the rival. */
  countHit(abilityId: string) {
    this.landed.set(abilityId, this.hits(abilityId) + 1);
  }
  /** One of the rival's shots died on the player's curtain. */
  countBlocked() {
    this.blockedShots++;
    this.blockedAt = this.arena.time;
  }
  get sinceBlocked() {
    return this.arena.time - this.blockedAt;
  }

  /** Start step `index`, passing over the ones already learned. */
  begin(index: number) {
    let to = index;
    while (to < TRAINING_STEPS.length && this.rules(to)?.known?.(this)) to++;
    this.step = to;
    this.startedAt = this.arena.time;
    this.pressedAt = undefined;
    this.waiting = false;
    this.blockedShots = 0;
    this.way = undefined;
    this.orb.clear();
    this.arena.orbs = [];
    if (this.id === "dash")
      this.blooms = { cast: 0, over: this.arena.time, dodged: false };
    this.rules(to)?.begin?.(this);
  }
  /** After a lost connection: the step from its start, the court cleared. */
  again() {
    if (this.waiting) return;
    this.arena.projectiles = [];
    this.arena.zones = [];
    this.begin(this.step);
  }
  /** The awaited press came: time runs again. */
  pressed() {
    this.waiting = false;
    this.way = undefined;
    this.pressedAt = this.arena.time;
  }
  /** After each tick of the room. */
  update() {
    const rules = this.rules(this.step);
    if (!rules) return;
    this.walked += Math.hypot(this.me.x - this.last.x, this.me.y - this.last.y);
    this.last = { x: this.me.x, y: this.me.y };
    this.watchBloom();
    if (
      rules.done(this) ||
      (this.pressedAt === undefined && rules.known?.(this))
    )
      return this.begin(this.step + 1);
    if (this.pressedAt !== undefined) return rules.after?.(this);
    rules.before?.(this);
    if (this.pressedAt !== undefined) return;
    if (rules.stop?.(this) && !this.disabled()) this.stop();
  }
  /** Everything the press needs is there when time stops. */
  private stop() {
    const action = trainingAction(this.step);
    if (!action) return;
    this.ready(action === "dash" ? "dash" : this.slotOf(action));
    this.me.recoveryUntil = Math.min(this.me.recoveryUntil, this.arena.time);
    const ice = this.bloom();
    if (action === "dash" && ice)
      this.way = findWayOut(
        this.me,
        this.rival,
        { x: ice.x, y: ice.y, r: ice.radius },
        this.iceReach(ice),
      );
    this.waiting = true;
  }
  private slotOf = (action: string) =>
    action.startsWith("skill") ? Number(action.slice("skill".length)) : -1;
  private rules = (index: number): StepRules | undefined =>
    RULES_OF[TRAINING_STEPS[index]?.id];
  /** A skill off cooldown (the ultimate charged), or the dash. */
  ready(what: number | "dash") {
    if (what === "dash") this.me.dashAt = 0;
    else if (what >= 0) {
      this.me.cooldowns[what] = 0;
      if (what === ULT_SLOT) this.me.ult = 100;
    }
  }
  /** The ultimate's meter up to `charge`, if it isn't there yet. */
  chargeTo(charge: number) {
    this.me.ult = Math.max(this.me.ult ?? 0, charge);
  }
  /** May the player's meter fill up? Only the gold orb does that. */
  get mayFill() {
    return (
      this.id === "ultimate" ||
      this.id === "finish" ||
      (this.id === "charge" && this.orb.taken)
    );
  }
  /** Where the next orb will be; one the player can walk straight to. */
  placeOrb() {
    const { arena, me } = this;
    this.orb.choose(arena.orbSpots(), me, (s) => !arena.lineClear(me, s));
  }
  putOrb(kind: OrbKind) {
    if (!this.orb.place) this.placeOrb();
    this.arena.putOrb(this.orb.put(kind, this.arena.time), kind);
  }
  private disabled = () =>
    this.me.statuses.some(
      (s) => s.until > this.arena.time && DISABLING_STATUSES.includes(s.kind),
    );

  /* ------------------------------------------------------- the rival */

  rivalNear = () =>
    Math.hypot(this.rival.x - this.me.x, this.rival.y - this.me.y) <
      RIVAL_GAP + 60 || this.age > 6;
  shard = () => this.arena.projectiles.find((p) => p.owner === this.rival.id);
  /** The curtain the player raised in this step, while it burns. */
  curtain = () =>
    this.arena.zones.find(
      (z) =>
        z.owner === this.me.id &&
        z.ability.kind === "screen" &&
        (z.born ?? 0) >= this.startedAt &&
        z.until > this.arena.time,
    );
  seesPlayer = () => this.arena.lineClear(this.rival, this.me);
  /** A slow shard at the player (or `at`), at most one every `every`
   *  seconds. */
  throwShard(every: number, at: Vec = this.me, shard = SLOW_SHARD) {
    if (this.arena.time < this.threwAt + every || !this.canAct()) return;
    this.threwAt = this.arena.time;
    this.face(at);
    this.arena.cast(this.rival, shard);
  }
  private canAct = () =>
    this.rival.hp > 0 &&
    !this.rival.statuses.some(
      (s) => s.until > this.arena.time && DISABLING_STATUSES.includes(s.kind),
    );
  private face(at: Vec = this.me) {
    const { rival } = this;
    rival.angle = Math.atan2(at.y - rival.y, at.x - rival.x);
    rival.lastInput = { ...rival.lastInput, aimX: at.x, aimY: at.y };
  }
  private bloom = () => this.arena.zones.find((z) => z.id === this.blooms.zone);
  bloomLeft() {
    const zone = this.bloom();
    return zone && zone.nextTick - this.arena.time;
  }
  inBloom() {
    const zone = this.bloom();
    return (
      !!zone &&
      Math.hypot(this.me.x - zone.x, this.me.y - zone.y) < this.iceReach(zone)
    );
  }
  private iceReach = (zone: { radius: number }) =>
    zone.radius + this.arena.hitRadius(this.me);
  /** The next Bloom at the player's feet, a moment after the last. */
  bloomAgain() {
    if (this.bloom() || this.arena.time < this.blooms.over + 1.1) return;
    if (!this.rivalNear() || !this.canAct() || this.disabled()) return;
    const seen = new Set(this.arena.zones.map((z) => z.id));
    this.face();
    this.arena.cast(this.rival, BLOOM);
    this.blooms.zone = this.arena.zones.find((z) => !seen.has(z.id))?.id;
    this.blooms.cast++;
  }
  /** Gone off: was the player out of it? */
  private watchBloom() {
    if (this.blooms.zone === undefined || this.bloom()) return;
    this.blooms.zone = undefined;
    this.blooms.over = this.arena.time;
    const caught = this.me.statuses.some(
      (s) => s.kind === "freeze" && s.until > this.arena.time,
    );
    // Walking out counts the second time: the first asks for the dash.
    if (!caught && (this.me.dashAt > this.arena.time || this.blooms.cast > 1))
      this.blooms.dodged = true;
    this.pressedAt = undefined;
  }
  /** Where the rival walks: up to the player, then she stands (or sways). */
  rivalInput(): Input {
    const { me, rival } = this;
    const input = { ...blankInput(), aimX: me.x, aimY: me.y };
    if (this.id === "move" || !this.id) return input;
    const fire = this.id === "curtain" && this.curtain();
    // Behind the fire she stands and shoots at it, never walks into it.
    if (fire) return { ...input, aimX: fire.x, aimY: fire.y };
    // An orb is the player's: she watches, and stands clear of it.
    const { place, taken } = this.orb;
    if (taken || this.id === "charge")
      return { ...input, ...this.aside(place ?? me) };
    if (place && Math.hypot(place.x - rival.x, place.y - rival.y) < RIVAL_CLEAR)
      return { ...input, ...this.backFrom(place) };
    if (place && this.nameOnTheWay(place)) return { ...input, dy: 1 };
    if (place) return input;
    const away = Math.hypot(me.x - rival.x, me.y - rival.y);
    if (away > RIVAL_GAP) return { ...input, ...this.toward(me) };
    if (this.id === "finish") return { ...input, ...this.spar() };
    if (away < RIVAL_CLOSE) return { ...input, ...this.backFrom(me) };
    return input;
  }
  /** Her name would lie under the arrow from the player to `place`. */
  private nameOnTheWay(place: Vec) {
    const { me, rival } = this,
      name = { x: rival.x - me.x, y: rival.y - RIVAL_NAME.up - me.y },
      way = { x: place.x - me.x, y: place.y - me.y },
      far = way.x ** 2 + way.y ** 2 || 1,
      along = Math.min(1, Math.max(0, (name.x * way.x + name.y * way.y) / far));
    return (
      Math.hypot(name.x - way.x * along, name.y - way.y * along) <
      RIVAL_NAME.clear
    );
  }
  /** Out of the way from one orb's place to the other's, and never above the
   *  player, where the line is. */
  private aside(walk: Vec) {
    const { me, rival } = this,
      side = rival.x < walk.x - RIVAL_ASIDE ? -1 : 1,
      to = {
        x: walk.x + side * RIVAL_ASIDE,
        y: Math.max(RULES.height / 2, me.y),
      };
    return Math.hypot(to.x - rival.x, to.y - rival.y) > 12
      ? this.toward(to)
      : {};
  }
  /** Up and down beside the player, never above or on top of them. */
  private spar() {
    const { me, rival } = this,
      below = rival.y - me.y,
      beside = Math.abs(rival.x - me.x) > 100;
    const dy =
      below < RIVAL_BAND.from
        ? 0.8
        : below > RIVAL_BAND.to
          ? -0.5
          : Math.cos(this.age * 1.4) > 0
            ? 0.25
            : -0.25;
    return { dx: beside ? 0 : Math.sign(rival.x - me.x) || 1, dy };
  }
  /** Away from `from`, while the way is clear. */
  private backFrom(from: Vec) {
    const { rival } = this,
      d = Math.hypot(rival.x - from.x, rival.y - from.y) || 1,
      way = { x: (rival.x - from.x) / d, y: (rival.y - from.y) / d },
      to = { x: rival.x + way.x * 60, y: rival.y + way.y * 60 };
    return this.arena.lineClear(rival, to) ? { dx: way.x, dy: way.y } : {};
  }
  /** Straight at `to`, or round what stands in the way by the clear lane. */
  private toward(to: Vec) {
    const from = this.rival;
    const goal = this.arena.lineClear(from, to)
      ? to
      : Math.abs(from.y - TRAINING_SPOT.y) > 12
        ? { x: from.x, y: TRAINING_SPOT.y }
        : { x: to.x, y: TRAINING_SPOT.y };
    const d = Math.hypot(goal.x - from.x, goal.y - from.y) || 1;
    return { dx: (goal.x - from.x) / d, dy: (goal.y - from.y) / d };
  }
}
const TRAINING_SPOT_AT: Vec = { x: TRAINING_SPOT.x, y: TRAINING_SPOT.y };
