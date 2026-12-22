/**
 * How Fawnfare behaves in the first seconds of "Shh" (shared
 * story/shy-start.ts has the scene and its numbers). It walks by this file
 * alone until `done`; then whoever runs the stage takes it over and lets
 * the first wave in.
 */
import {
  blocked,
  move,
  normalize,
  type Fighter,
} from "../../../../../packages/shared/src/index.js";
import {
  SHY_START as S,
  type ShySnapshot,
  type ShyStep,
} from "../../../../../packages/shared/src/story/shy-start.js";
import { BesideWalk } from "../walk-beside.js";

/** It never backs nearer the edge of the floor than this (px). */
const FROM_EDGE = 90;
/** Ways out it tries, straight back first (radians off it). */
const WAYS_OUT = [0, 0.5, -0.5, 1, -1, 1.4, -1.4];
/** How far ahead a way must be clear (px), and how much room it keeps. */
const LOOK_AHEAD = 24;

export class ShyStart {
  private doing: ShyStep = "hush";
  private since: number;
  /** The bell: the first moment it is stepped, not the countdown before. */
  private began?: number;
  private light = 1;
  /** How long you have held still (s). */
  private stillFor = 0;
  private heading: number;
  private readonly beside = new BesideWalk(S.heel, S.swing);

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
    this.heading = Math.PI / 2;
    this.settle();
  }

  get done() {
    return this.doing === "heel";
  }
  snapshot(): { shy: ShySnapshot } {
    return {
      shy: {
        step: this.doing,
        since: this.since,
        light: Math.round(this.light * 100) / 100,
      },
    };
  }

  /** One tick, at the room's time `now`. */
  step(dt: number, now: number) {
    if (this.began === undefined) this.began = this.since = now;
    if (this.done || dt <= 0) return;
    const coming = this.comingAt();
    const speed = Math.hypot(this.player.vx, this.player.vy);
    this.stillFor = speed < S.still ? this.stillFor + dt : 0;
    this.glow(dt, coming);
    this.heading = Math.atan2(
      this.player.y - this.fawn.y,
      this.player.x - this.fawn.x,
    );
    if (coming > S.notice && this.distance() > S.heel) {
      this.go("back", now);
      this.backAway(coming * dt);
    } else if (this.doing === "back") this.go("hush", now);
    else if (this.doing === "hush") {
      if (this.stillFor >= S.wait) this.go("peek", now);
    } else if (this.doing === "peek") {
      if (now - this.since >= S.peek) this.go("come", now);
    } else this.come(dt, now);
    if (now - this.began >= S.most) this.go("heel", now);
    this.settle();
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
  /** Down with every step you take at it, up again while you don't. */
  private glow(dt: number, coming: number) {
    const { spent, back, least } = S.light;
    const by = coming > S.notice ? (-coming * dt) / spent : dt / back;
    this.light = Math.max(least, Math.min(1, this.light + by));
  }
  /** Away from you by `by` px, round what stands in its way. */
  private backAway(by: number) {
    const straight = this.heading + Math.PI;
    const way = WAYS_OUT.map((off) => straight + off).find(
      (a) =>
        !blocked(
          this.fawn.x + Math.cos(a) * LOOK_AHEAD,
          this.fawn.y + Math.sin(a) * LOOK_AHEAD,
          FROM_EDGE,
        ),
    );
    // Cornered: it only makes itself small.
    if (way === undefined) return;
    move(this.fawn, Math.cos(way) * by, Math.sin(way) * by);
  }
  private come(dt: number, now: number) {
    if (this.beside.step(this.fawn, this.player, S.walk * dt))
      this.go("heel", now);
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
