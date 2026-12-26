/**
 * Orb Ball in the Plaza's scene: feeds the ball as you see it
 * (plaza-ball-view.ts) with your walk and the server's news, tells the server
 * of your shots, and hands the scene the ball and the pitch bots to draw.
 * The scene only calls it (plaza-scene.ts).
 */
import type {
  PlazaBody,
  PlazaState,
} from "../../../../packages/shared/src/plaza";
import type { Way } from "../../../../packages/shared/src/plaza-ball";
import type { BallMoment } from "../game-audio/pitch-tracker";
import { PlazaBallView, type PlaceAt } from "./plaza-ball-view";

/** The ball as the scene draws it. */
export interface DrawnBall {
  x: number;
  y: number;
  z: number;
  /** Its radius (px), and how far it has rolled round (rad). */
  r: number;
  spin: number;
}
export interface OrbBallScene {
  ball: DrawnBall;
  /** Your body as stepped, not as drawn. */
  body: PlazaBody;
  /** Your step clock: the end of its last whole step, and its time (ms). */
  steps: { readonly core: number; readonly now: number };
  place: PlaceAt;
  /** Tell the server of a shot that way, stamped now; its number. */
  shoot(way: Way): number;
  /** The ball a frame on (`dt` seconds), to be heard; null: none near. */
  hear(ball: BallMoment | null, dt: number): void;
}

/** A press this soon after Dash became KICK (ms), as the ball rolls in
 * behind your run, was meant for the Dash the thumb was going down on. */
const MEANT_DASH = 150;

export class OrbBall {
  private view = new PlazaBallView();
  private asked = false;
  private bots = new Map<number, Way>();
  /** Since when the button is KICK (your clock, ms); null: it is Dash. */
  private kickSince: number | null = null;
  constructor(private scene: OrbBallScene) {}

  /** A snapshot, `lagMs` behind your clock; the others are placed by now. */
  news(s: PlazaState, lagMs: number) {
    const { steps, place } = this.scene;
    if (s.ball) this.view.news(s, steps.now - lagMs, steps.core, place);
    else this.view.away();
  }
  /** Your body has taken a whole step with this stick. */
  walked(stick: Way) {
    this.view.walked(this.scene.steps.core, this.scene.body, stick);
  }
  /** Your body was put this much further by a correction. */
  shift(dx: number, dy: number) {
    this.view.shift(dx, dy);
  }

  /** The dash button is KICK now: the ball is at your feet. */
  get canKick() {
    const can = this.view.canKick(this.scene.body);
    if (!can) this.kickSince = null;
    else this.kickSince ??= this.scene.steps.now;
    return can;
  }
  /** The ball has only just rolled in behind you as you run on: not yours. */
  private get passing() {
    const { body, ball, steps } = this.scene;
    return (
      this.kickSince !== null &&
      steps.now - this.kickSince < MEANT_DASH &&
      body.speed > 0 &&
      (ball.x - body.x) * body.vx + (ball.y - body.y) * body.vy < 0
    );
  }
  /** The dash button or key was pressed. Returns true when it is a shot,
   * taken with the stick as it is read next (`kick`). */
  askKick() {
    return (this.asked = this.canKick && !this.passing);
  }
  /** Nothing asked for before a photo or a sleep goes off after it. */
  forget() {
    this.asked = false;
  }
  /** The shot asked for goes off, the way the stick is pushed now. */
  kick(stick: Way) {
    if (!this.asked) return;
    this.asked = false;
    const { body, steps, shoot } = this.scene;
    this.view.kick(steps.core, { ...body, stick }, stick, shoot);
  }

  /** A frame of `dt` seconds, `rest` of them past the last whole step. */
  frame(dt: number, rest: number) {
    this.scene.hear(this.view.moment(), dt);
    if (!this.view.started) return;
    this.view.frame(dt);
    const { ball } = this.scene,
      { x, y, z } = this.view.drawn(rest);
    ball.spin += Math.hypot(x - ball.x, y - ball.y) / ball.r;
    ball.x = x;
    ball.y = y;
    ball.z = z;
    this.bots.clear();
    for (const b of this.view.bots(rest)) this.bots.set(b.id, b);
  }
  /** Where a pitch bot is drawn: in your timeline, as the ball is. Anyone
   * else (and any bot of an older server): undefined. */
  botAt(id: number | undefined): Way | undefined {
    return id === undefined ? undefined : this.bots.get(id);
  }
  /** Goals this visit of someone at the pitch (0: none, or not there). */
  goalsOf(id: number | null | undefined) {
    return (id != null && this.view.goals.get(id)) || 0;
  }
}
