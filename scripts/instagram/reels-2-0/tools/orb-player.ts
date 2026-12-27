/**
 * Our player in an Orb Ball take, as people play: waits outside, runs at the
 * ball, turns with it toward the goal, KICKs the way they face; and if the
 * keeper saves it, goes for the loose ball and shoots again. The search
 * (orb-story-search.ts) and the recorder (plaza-direct.ts) both play it, so
 * a take films as it was found.
 */
import { runAndTurn } from "./orb-play-search";

export type P = [number, number];
export interface OrbPlan {
  /** When they set off (s). */
  go: number;
  /** Their pace with the ball at their feet (of full speed). */
  pace: number;
  /** Each shot: where at, and after how long with the ball (s). */
  shots: { aim: P; carry: number }[];
  /** Has had enough: only walks there, this slowly (of full speed), whatever
   *  the ball does. */
  trudge?: { to: P; pace: number };
}
export interface OrbSeen {
  t: number;
  me: P;
  ball: P;
  /** They touched the ball last. */
  mine: boolean;
}
/** KICK with the ball's middle this near theirs (px; PLAZA_KICK.reach 84). */
const CLOSE = 70;
/** They look where a shot went before they go after it (s). */
const LOOK = 0.25;
/** How fast they turn with the ball (radians a second), however often they
 *  are asked. */
const TURNS = 3.6;

export class OrbPlayer {
  /** Shots taken, and when. */
  readonly kicks: number[] = [];
  /** When they got the ball this time. */
  since: number | null = null;
  private heading: P | null = null;
  private was: P | null = null;
  private then = 0;
  /** Their shot has been stopped by somebody. */
  private stopped = true;
  constructor(readonly plan: OrbPlan) {}
  /** The shot they are playing for, or their last. */
  get shot() {
    const { shots } = this.plan;
    return shots[Math.min(this.kicks.length, shots.length - 1)];
  }
  get done() {
    return this.kicks.length >= this.plan.shots.length;
  }
  step({ t, me, ball, mine }: OrbSeen): { stick: P; kick: P | null } {
    const still = { stick: [0, 0] as P, kick: null },
      moving =
        !!this.was && Math.hypot(me[0] - this.was[0], me[1] - this.was[1]) > 1;
    this.was = me;
    const most = TURNS * Math.max(0, t - this.then);
    this.then = t;
    const { trudge } = this.plan;
    if (trudge) {
      const dx = trudge.to[0] - me[0],
        dy = trudge.to[1] - me[1],
        d = Math.hypot(dx, dy);
      if (t < this.plan.go || d < 8) return still;
      const k = trudge.pace / d;
      return { stick: [dx * k, dy * k], kick: null };
    }
    if (t < this.plan.go || this.done) return still;
    const kicked = this.kicks.at(-1);
    if (kicked !== undefined && !this.stopped) {
      if (!mine) this.stopped = true;
      return still;
    }
    if (kicked !== undefined && t < kicked + LOOK) return still;
    if (!mine) this.since = null;
    else this.since ??= t;
    const { aim, carry } = this.shot,
      turn = runAndTurn(me, ball, aim, this.heading, mine, most);
    this.heading = turn.heading;
    const d = Math.hypot(ball[0] - me[0], ball[1] - me[1]),
      k = mine ? this.plan.pace : 1,
      stick: P = [turn.stick[0] * k, turn.stick[1] * k];
    if (
      moving &&
      mine &&
      t - this.since! >= carry &&
      d < CLOSE &&
      turn.facing
    ) {
      const gx = aim[0] - ball[0],
        gy = aim[1] - ball[1],
        g = Math.hypot(gx, gy);
      this.kicks.push(t);
      this.stopped = false;
      this.since = null;
      return { stick, kick: [gx / g, gy / g] };
    }
    return { stick, kick: null };
  }
}
