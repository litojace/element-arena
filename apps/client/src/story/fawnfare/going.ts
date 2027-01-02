// How far and how fast Fawnfare goes, from where it is drawn each frame: its
// hooves then step as far as it really moves, in a comic and in a fight.
import type { Stage } from "./anatomy";
import { gaitAt, type Going } from "./gait";

/** How long its pace takes to follow how fast it is moved (s). */
const SETTLES = 0.09;
/** No more rounds of its hooves a second than this, however fast it goes. */
const MOST_ROUNDS = 3.6;
/** A gap longer than this (s) is no step: it was away, and starts over. */
const AWAY = 0.25;

export class GoingLine {
  private at?: { x: number; y: number; time: number };
  private going: Going = { rounds: 0, pace: 0 };

  /** It is drawn at (x, y), art units, at `time` (s). */
  step(stage: Stage, x: number, y: number, time: number): Going {
    const was = this.at;
    if (was && time === was.time) return this.going;
    this.at = { x, y, time };
    const dt = was ? time - was.time : 0;
    if (!was || dt < 0 || dt > AWAY)
      return (this.going = { rounds: this.going.rounds, pace: 0 });
    const gone = Math.hypot(x - was.x, y - was.y);
    const starts = this.going.pace === 0;
    const follows = starts ? 1 : 1 - Math.exp(-dt / SETTLES);
    const pace = this.going.pace + (gone / dt - this.going.pace) * follows;
    const rounds = Math.min(
      gone / gaitAt(stage, pace).stride,
      MOST_ROUNDS * dt,
    );
    return (this.going = { rounds: this.going.rounds + rounds, pace });
  }
}
