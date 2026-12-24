/**
 * How Fawnfare behaves in the first seconds of "Shh" (shared
 * story/shy-start.ts has the scene and its numbers). It walks by this file
 * alone until `done`; then whoever runs the stage takes it over and lets
 * the first wave in.
 */
import {
  RULES,
  blocked,
  move,
  normalize,
  type Fighter,
} from "../../../../../packages/shared/src/index.js";
import {
  SHY_START as S,
  shyTogether,
  type ShySnapshot,
  type ShyStep,
} from "../../../../../packages/shared/src/story/shy-start.js";
import type { EscortOpening } from "../escort-openings.js";
import { BesideWalk } from "../walk-beside.js";
import { CastWatch } from "./startle.js";

/** It never backs nearer the edge of the floor than this, or a stone (px). */
const FROM_EDGE = 90;
const FROM_STONE = RULES.radius + 8;
/** Ways out it tries, straight back first (radians off it). */
const WAYS_OUT = [0, 0.5, -0.5, 1, -1, 1.4, -1.4];
/** How far ahead a way out must be clear (px). */
const LOOK_AHEAD = 24;
/** Beside you, it goes after you once you are this much further off (px). */
const SLACK = 24;

const freeToBack = (x: number, y: number) =>
  Math.min(x, y, RULES.width - x, RULES.height - y) >= FROM_EDGE &&
  !blocked(x, y, FROM_STONE);

export class ShyStart implements EscortOpening {
  private doing: ShyStep = "hush";
  private since: number;
  /** The bell: the first moment it is stepped, not the countdown before. */
  private began?: number;
  private light = 1;
  /** How long you have held still (s). */
  private stillFor = 0;
  private heading: number;
  /** Its hop back from a cast goes on until then. */
  private hopsUntil = -Infinity;
  /** When it had come to you, and you had looked at each other. */
  private togetherAt?: number;
  private over = false;
  private readonly beside = new BesideWalk(S.heel, S.swing);
  private readonly casts: CastWatch;

  constructor(
    private readonly fawn: Fighter,
    private readonly player: Fighter,
    now: number,
  ) {
    this.since = now;
    Object.assign(fawn, S.start);
    Object.assign(player, {
      x: S.start.x,
      y: S.start.y + S.apart,
      angle: -Math.PI / 2,
    });
    this.casts = new CastWatch(player);
    this.heading = Math.PI / 2;
    this.settle();
  }

  get done() {
    return this.over;
  }
  snapshot(): { shy: ShySnapshot } {
    return {
      shy: {
        step: this.doing,
        since: this.since,
        ...(this.togetherAt === undefined
          ? {}
          : { togetherAt: this.togetherAt }),
        light: Math.round(this.light * 100) / 100,
      },
    };
  }

  /** One tick, at the room's time `now`. */
  step(dt: number, now: number) {
    // The first step's time is the countdown's: the scene starts now.
    if (this.began === undefined) {
      this.began = this.since = now;
      return;
    }
    if (this.done || dt <= 0) return;
    this.heading = Math.atan2(
      this.player.y - this.fawn.y,
      this.player.x - this.fawn.x,
    );
    if (shyTogether(this.doing)) this.stayBeside(dt, now);
    else if (this.doing === "look") this.look(now);
    else this.beShy(dt, now, now - this.began);
    this.settle();
  }

  /** Until it has come to you: what you do scares it, or lets it come. */
  private beShy(dt: number, now: number, age: number) {
    const speed = Math.hypot(this.player.vx, this.player.vy);
    this.stillFor = speed < S.still ? this.stillFor + dt : 0;
    // Shy long enough: whatever you do now, it comes.
    const brave = age >= S.most;
    const coming = brave ? 0 : this.comingAt();
    if (this.casts.cast() && !brave) this.startle(now);
    this.glow(dt, coming);
    const hops = !brave && now < this.hopsUntil;
    const scared = coming > S.notice && this.distance() > S.heel;
    if (hops || scared) {
      const hop = hops ? (S.hop.back / S.hop.seconds) * dt : 0;
      this.go("back", now);
      this.backAway(Math.max(hop, scared ? coming * dt : 0));
    } else if (brave) {
      this.go("come", now);
      this.come(S.hurry * dt, now);
    } else if (this.doing === "back") this.go("hush", now);
    else if (this.doing === "hush") {
      if (this.stillFor >= S.wait) this.go("peek", now);
    } else if (this.doing === "peek") {
      if (now - this.since >= S.peek) this.go("come", now);
    } else this.come(S.walk * dt, now);
    if (age >= S.latest) this.go("look", now);
  }

  /** You look at each other, the camera close. */
  private look(now: number) {
    this.light = 1;
    if (now - this.since < S.look) return;
    this.togetherAt = now;
    this.go("heel", now);
  }

  /** At your heel while the camera goes back out; then it is over. */
  private stayBeside(dt: number, now: number) {
    if (this.doing === "follow" || this.distance() > S.heel + SLACK) {
      const there = this.beside.step(this.fawn, this.player, S.hurry * dt);
      this.go(there ? "heel" : "follow", now);
    }
    if (now - (this.togetherAt ?? now) < S.out) return;
    this.go("heel", now);
    this.over = true;
  }

  /** How fast you walk towards it (px/s); less than nothing going away. */
  private comingAt() {
    const to = normalize(
      this.fawn.x - this.player.x,
      this.fawn.y - this.player.y,
    );
    return this.player.vx * to.x + this.player.vy * to.y;
  }
  private distance() {
    return Math.hypot(this.player.x - this.fawn.x, this.player.y - this.fawn.y);
  }
  private startle(now: number) {
    this.hopsUntil = now + S.hop.seconds;
    this.stillFor = 0;
    this.light = Math.max(S.light.least, this.light - S.light.startled);
  }
  /** Down with every step you take at it, up again while you don't. */
  private glow(dt: number, coming: number) {
    const { spent, back, least } = S.light;
    const by = coming > S.notice ? (-coming * dt) / spent : dt / back;
    this.light = Math.max(least, Math.min(1, this.light + by));
  }
  /** Away from you by `by` px, round what stands in its way. */
  private backAway(by: number) {
    const straight = this.heading + Math.PI;
    const way = WAYS_OUT.map((off) => straight + off).find((a) =>
      freeToBack(
        this.fawn.x + Math.cos(a) * LOOK_AHEAD,
        this.fawn.y + Math.sin(a) * LOOK_AHEAD,
      ),
    );
    // Cornered: it only makes itself small.
    if (way === undefined) return;
    move(this.fawn, Math.cos(way) * by, Math.sin(way) * by);
  }
  private come(by: number, now: number) {
    if (this.beside.step(this.fawn, this.player, by)) this.go("look", now);
  }
  private go(step: ShyStep, now: number) {
    if (this.doing === step) return;
    this.doing = step;
    this.since = now;
  }
  /** It walks by this file alone: the simulation never moves it. */
  private settle() {
    Object.assign(this.fawn, { angle: this.heading, vx: 0, vy: 0 });
  }
}
