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
  /** Tell the server of a shot that way, stamped now. */
  shoot(way: Way): void;
}

export class OrbBall {
  private view = new PlazaBallView();
  private asked = false;
  private bots = new Map<number, Way>();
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
    return this.view.canKick(this.scene.body);
  }
  /** The dash button or key was pressed. Returns true when it is a shot,
   * taken with the stick as it is read next (`kick`). */
  askKick() {
    return (this.asked = this.canKick);
  }
  /** Nothing asked for before a photo or a sleep goes off after it. */
  forget() {
    this.asked = false;
  }
  /** The shot asked for goes off, the way the stick is pushed now. */
  kick(stick: Way) {
    if (!this.asked) return;
    this.asked = false;
    const { body, steps, shoot } = this.scene,
      way = this.view.kick(steps.core, { ...body, stick }, stick);
    if (way) shoot(way);
  }

  /** A frame of `dt` seconds, `rest` of them past the last whole step. */
  frame(dt: number, rest: number) {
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
  botAt(id: number): Way | undefined {
    return this.bots.get(id);
  }
  /** Your side: 0 blue, attacking right, 1 red; null not playing. */
  get side() {
    return this.view.side;
  }
  sideOf(id: number | undefined) {
    return this.view.sideOf(id);
  }
}
