/**
 * First Tussle (docs/story/finale.md, "T5"): Fawnfare trots up to you,
 * stops, aims and headbutts, until one lands. Then the room holds for you,
 * and your answer sounds the last note. You can't be beaten, nor can it:
 * at 1 health it sits down laughing and gets up again.
 *
 * It walks by this file alone (the base simulation only slides it when it
 * is hit), and its headbutt is dealt here, past every guard and pet: a
 * baby's first hit always counts.
 */
import {
  RULES,
  ULT_SLOT,
  blocked,
  move,
  normalize,
  type Fighter,
  type Input,
  type Vec,
} from "../../../../../packages/shared/src/index.js";
import {
  FAWNFARE_ID,
  FAWNFARE_NAME,
  FIRST_TUSSLE as T,
  TUSSLE_NOTE,
  type TussleStep,
} from "../../../../../packages/shared/src/story/first-tussle.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { FloorContext, FloorGame } from "./floor-game.js";

/** Its coat's gold: the colour of its burst when it lands. */
const FAWN_GOLD = 0xf6c453;
/** What an input is left with while everything holds. */
const FREE_OF_MOVES = {
  dx: 0,
  dy: 0,
  basic: false,
  dash: false,
  jump: false,
} as const;
/** Its lunge (px/s): from where it aimed to where it touches you. */
const LUNGE_SPEED =
  (T.wobble.at - T.headbutt.touch) / (T.headbutt.contact - T.headbutt.lunge);

export const firstTussle = (context: FloorContext): FloorGame =>
  new FirstTussle(context);

class FirstTussle implements FloorGame {
  private readonly fawn: Fighter;
  private doing: TussleStep = "hello";
  private since?: number;
  private misses = 0;
  /** Where it stands: the simulation may only slide it from here. */
  private at: Vec;
  /** Which way it looks (radians). */
  private heading = Math.PI / 2;
  /** How far it was slid lately (px): never past `push.most`. */
  private slid = 0;
  /** The side of you it comes to: 1 your right, -1 your left. */
  private side = 1;
  /** This headbutt has passed its moment. */
  private spent = false;
  /** The room's time its headbutt landed. */
  private landedAt?: number;
  private answered = false;
  private nudged = false;
  /** The player's last swing: when, and the cooldown it left. */
  private swing = { at: -Infinity, basicAt: 0 };
  /** The last swing that reached Fawnfare. */
  private reachedAt = -Infinity;
  /** One of your basics reached it after its own hit had landed. */
  private lateBolt = false;
  private lastEvent = 0;

  constructor(private readonly c: FloorContext) {
    const { arena, player } = c;
    this.fawn = c.seat(FAWNFARE_ID, FAWNFARE_NAME, "fawnfare");
    this.at = { ...T.start };
    this.fawn.hp = T.health;
    this.settle();
    Object.assign(player, {
      x: T.start.x,
      y: T.start.y + T.apart,
      angle: -Math.PI / 2,
    });
    this.lastEvent = arena.events.at(-1)?.id ?? 0;
    this.swing.basicAt = player.basicAt;
  }

  // ------------------------------------------------------- What you may do

  /**
   * Once its hit has landed you stand still, and the eighth button or your
   * basic answers it, no bolt fired. Before that, only the basic, dash and
   * jump (the room rests the skills).
   */
  allow(input: Input): Input {
    if (this.landedAt === undefined) return input;
    if (this.doing === "bonk" && this.answers(input)) this.answer();
    return {
      ...input,
      ...FREE_OF_MOVES,
      // Eye to eye, whatever you aimed at.
      aimX: this.at.x,
      aimY: this.at.y,
    };
  }
  /** The eighth button, or a basic that is ready to go. */
  private answers(input: Input) {
    const { arena, player } = this.c;
    return (
      input.skill === ULT_SLOT || (input.basic && arena.time >= player.basicAt)
    );
  }
  private answer() {
    if (this.answered) return;
    this.answered = true;
    this.countBump(this.c.arena.time);
  }

  /** It never goes under 1 health, and nothing is taken while it is dizzy. */
  damageLimit(body: Fighter) {
    return this.landedAt === undefined && this.doing !== "dizzy"
      ? Math.max(0, body.hp - 1)
      : 0;
  }

  snapshot() {
    return {
      tussle: {
        step: this.doing,
        since: this.since ?? this.c.arena.time,
        misses: this.misses,
      },
    };
  }

  // --------------------------------------------------------------- A tick

  step(dt: number) {
    const { arena, player } = this.c;
    // Its hello starts with the fight, not with the countdown before it.
    this.since ??= arena.time;
    this.readSwings();
    this.slide(dt);
    const age = arena.time - this.since;
    // It never gives up a headbutt it has begun: no hitting it for ever.
    if (this.fawn.hp <= 1 && ["hello", "trot", "miss"].includes(this.doing))
      this.go("dizzy");
    else
      switch (this.doing) {
        case "hello":
          this.face(player);
          if (age >= T.hello) this.go("trot");
          break;
        case "trot":
          this.trot(dt, age);
          break;
        case "wobble":
          this.face(player);
          if (this.sure()) this.approach(dt, T.sure.speed);
          if (age >= T.wobble.seconds) this.go("headbutt");
          break;
        case "headbutt":
          this.headbutt(dt, age);
          break;
        case "miss":
          if (age >= T.miss.seconds) this.go("trot");
          break;
        case "dizzy":
          if (age >= T.dizzy.seconds) {
            this.fawn.hp = T.dizzy.health;
            this.go("trot");
          }
          break;
        case "bonk":
          this.waitForAnswer(dt, age);
          break;
        case "note":
          if (age >= T.note) this.c.finish(STORY_LINES.finaleDraw);
          break;
      }
    this.settle();
  }

  private go(step: TussleStep) {
    this.doing = step;
    this.since = this.c.arena.time;
    this.spent = false;
  }

  // ------------------------------------------------------- What Fawnfare does

  private trot(dt: number, age: number) {
    const { player } = this.c;
    this.face(player);
    const speed = this.sure()
      ? T.sure.speed
      : Math.min(T.trot.most, T.trot.speed + this.misses * T.trot.perMiss);
    if (this.approach(dt, speed)) this.go("wobble");
    else if (!this.sure() && age >= T.trot.tired) this.missed();
  }

  /** The one move. Its aim was taken in the wobble; it lands once, or never. */
  private headbutt(dt: number, age: number) {
    const { arena, player } = this.c;
    const sure = this.sure();
    if (sure && !this.spent) this.face(player);
    if (!this.spent && age >= T.headbutt.lunge)
      this.close(dt, sure ? T.sure.speed : LUNGE_SPEED);
    if (!this.spent && age >= T.headbutt.contact) {
      const inAir = player.jumpUntil > arena.time;
      if (this.reaches() && !inAir) return this.land();
      // From the fourth try it waits for you to come down, and lands.
      if (!sure) this.spent = true;
    }
    if (!this.spent) return;
    const { seconds, contact } = T.headbutt;
    const run = (T.miss.past / (seconds - contact)) * dt;
    move(this.at, Math.cos(this.heading) * run, Math.sin(this.heading) * run);
    if (age >= seconds) this.missed();
  }

  private missed() {
    this.misses++;
    if (this.misses === 1) this.c.say(STORY_LINES.finaleAim);
    if (this.misses === 2) this.c.say(STORY_LINES.finaleHoldStill);
    this.go("miss");
  }

  /** bonk. One point, whoever guards it, and everything holds. */
  private land() {
    const { arena, player, run } = this.c;
    this.landedAt = arena.time;
    run.stopClock(arena);
    this.countBump(this.reachedAt);
    player.hp = Math.max(1, player.hp - T.headbutt.damage);
    Object.assign(player, {
      vx: 0,
      vy: 0,
      dashUntil: 0,
      angle: this.heading + Math.PI,
      lastInput: { ...player.lastInput, ...FREE_OF_MOVES },
    });
    arena.event("hit", player, FAWN_GOLD, T.headbutt.damage);
    Object.assign(arena.events[arena.events.length - 1], {
      target: player.id,
      source: this.fawn.id,
    });
    this.go("bonk");
  }

  /** It waits for you: nobody plays the note for you. */
  private waitForAnswer(dt: number, age: number) {
    this.close(dt, T.sure.speed);
    // A bolt already on its way when the hit landed is an answer too.
    if (this.lateBolt) this.answered = true;
    if (!this.answered) {
      if (!this.nudged && age >= T.bonk.nudge) {
        this.nudged = true;
        this.c.say(STORY_LINES.finaleTakesTwo);
      }
      return;
    }
    if (age < T.bonk.least) return;
    const { arena, player } = this.c;
    arena.event("burst", player, FAWN_GOLD, undefined, player.id, TUSSLE_NOTE);
    this.go("note");
  }

  // ------------------------------------------------------------ Its body

  private distance() {
    const { player } = this.c;
    return Math.hypot(player.x - this.at.x, player.y - this.at.y);
  }
  private face(to: Vec) {
    if (this.distance() > 1)
      this.heading = Math.atan2(to.y - this.at.y, to.x - this.at.x);
  }
  /** Towards its place beside you at `speed`; true once it is there. */
  private approach(dt: number, speed: number) {
    const { player } = this.c;
    // The nearer side, kept until it is well across, and never in the wall.
    const across = (this.at.x - player.x) * this.side;
    const goal = () => player.x + this.side * T.wobble.at;
    if (across < -RULES.radius) this.side = -this.side;
    if (blocked(goal(), player.y)) this.side = -this.side;
    const dx = goal() - this.at.x,
      dy = player.y - this.at.y,
      left = Math.hypot(dx, dy),
      by = Math.min(speed * dt, left);
    if (left > 0.01) move(this.at, (dx / left) * by, (dy / left) * by);
    return left - by < 1;
  }
  /** Straight at you, until the two of you touch. */
  private close(dt: number, speed: number) {
    const { player } = this.c;
    const by = Math.min(speed * dt, this.distance() - T.headbutt.touch);
    if (by <= 0) return;
    const to = normalize(player.x - this.at.x, player.y - this.at.y);
    move(this.at, to.x * by, to.y * by);
  }
  private sure() {
    return this.misses + 1 >= T.sure.from;
  }
  /** You are in front of it, within its reach (to your edge). */
  private reaches() {
    const { player } = this.c;
    const d = this.distance();
    if (d > T.headbutt.reach + RULES.radius) return false;
    const to = normalize(player.x - this.at.x, player.y - this.at.y);
    const facing =
      to.x * Math.cos(this.heading) + to.y * Math.sin(this.heading);
    return d < 1 || facing >= T.headbutt.arc;
  }
  /**
   * Aiming, it digs its hooves in: a hit then would push it out of its own
   * reach, and a hello a moment early would cost you the hit.
   */
  private dugIn() {
    return ["wobble", "headbutt", "bonk", "note"].includes(this.doing);
  }
  /** What the tick's hits slid it by, kept within `push.most`. */
  private slide(dt: number) {
    this.slid = Math.max(0, this.slid - T.push.recover * dt);
    const dx = this.fawn.x - this.at.x,
      dy = this.fawn.y - this.at.y,
      by = Math.hypot(dx, dy);
    if (by < 0.01 || this.dugIn()) return;
    const kept = Math.min(by, T.push.most - this.slid);
    this.slid += kept;
    move(this.at, (dx / by) * kept, (dy / by) * kept);
  }
  /** Where it is now, for the room and the player's screen. */
  private settle() {
    const { fawn, at } = this;
    // The simulation turns and carries every fighter by its input: not this one.
    Object.assign(fawn, { ...at, vx: 0, vy: 0, angle: this.heading });
    fawn.statuses = [];
  }

  // -------------------------------------------------------- Your bump back

  /**
   * Your swings, and those that reached it, from the room's own events: the
   * star goes by when you swung, so a bolt still in the air counts.
   */
  private readSwings() {
    const { arena, player } = this.c;
    if (player.basicAt !== this.swing.basicAt)
      this.swing = { at: arena.time, basicAt: player.basicAt };
    const basic = arena.kit(player).basic.id;
    for (const e of arena.events) {
      if (e.id <= this.lastEvent) continue;
      this.lastEvent = e.id;
      if (
        e.kind !== "hit" ||
        e.source !== player.id ||
        e.target !== this.fawn.id ||
        e.abilityId !== basic
      )
        continue;
      this.reachedAt = this.swing.at;
      if (this.landedAt !== undefined) this.lateBolt = true;
    }
    if (this.lateBolt) this.countBump(this.reachedAt);
  }
  /** Keep the nearest swing to the headbutt (its fact: the third star). */
  private countBump(swungAt: number) {
    if (this.landedAt === undefined || swungAt === -Infinity) return;
    const { facts } = this.c.run;
    const gap = Math.round(Math.abs(swungAt - this.landedAt) * 1000) / 1000;
    facts.bumpBack = Math.min(facts.bumpBack ?? Infinity, gap);
  }
}
