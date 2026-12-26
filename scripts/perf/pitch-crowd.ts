/**
 * How crowded Orb Ball is, and how long a person keeps the ball, sampled once
 * a server tick (scripts/perf/plaza-ball-sim.ts). Told by places alone, so
 * any version of the match can be measured the same way.
 */
interface Spot {
  x: number;
  y: number;
}
export interface PitchCrowd {
  /** Bots within 90 px of the ball (mean), and how often two or more are (%). */
  crowd: number;
  crowded: number;
  /** Bots within 90 px of the person while they have the ball (mean). */
  pressed: number;
  /** Of all the time played, the share they have the ball (%), and the share
   * that is spent in spells of more than two seconds (%). */
  held: number;
  heldLong: number;
}

const NEAR = 90,
  /** This near it, somebody touches it; it is theirs until another does, or
   * it is this far off (px). */
  TOUCH = 50,
  LOST = 160,
  /** A spell this long (ms) is keeping the ball. */
  LONG = 2000;

export class PitchWatch {
  private ticks = 0;
  private bots = 0;
  private two = 0;
  private near = 0;
  private spells: number[] = [];
  private spell = 0;
  private yours = false;

  /** One tick of `ms` with the ball in play. */
  tick(ms: number, ball: Spot, bots: readonly Spot[], person: Spot) {
    const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y),
      atBall = bots.filter((b) => far(b, ball) < NEAR).length,
      mine = far(person, ball);
    this.ticks++;
    this.bots += atBall;
    if (atBall > 1) this.two++;
    if (bots.some((b) => far(b, ball) < Math.min(TOUCH, mine)))
      this.yours = false;
    else if (mine < TOUCH) this.yours = true;
    if (this.yours && mine < LOST) {
      this.spell += ms;
      this.near += bots.filter((b) => far(b, person) < NEAR).length * ms;
    } else this.lost();
    this.ms = ms;
  }
  private ms = 0;
  /** The ball is out of play, or somebody else's. */
  lost() {
    if (this.spell) this.spells.push(this.spell);
    this.spell = 0;
    this.yours = false;
  }
  result(): PitchCrowd {
    this.lost();
    const sum = (l: number[]) => l.reduce((a, b) => a + b, 0),
      all = this.ticks * this.ms || 1,
      r = (n: number, k: number) => Math.round(n * k) / k,
      held = sum(this.spells);
    return {
      crowd: r(this.bots / (this.ticks || 1), 100),
      crowded: r((100 * this.two) / (this.ticks || 1), 10),
      pressed: r(this.near / (held || 1), 100),
      held: r((100 * held) / all, 10),
      heldLong: r((100 * sum(this.spells.filter((s) => s > LONG))) / all, 10),
    };
  }
}
