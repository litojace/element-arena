/**
 * How a champion walks and runs (docs/walk.md). All of it comes from how far
 * it has gone over the ground, never from the clock: a foot stays where it was
 * put down while the body goes over it, then swings on to the next place; it
 * walks no faster than its legs can, and past that it spends longer in the air
 * between two steps. Standing still, its feet come home and nothing moves.
 *
 * Lengths are in rig units (a champion is about 75 tall), x to the right and
 * y down the screen, as the game's ground is drawn. Drawing only.
 */

const TAU = Math.PI * 2;

/** What a champion's own legs and weight make of a walk. */
export interface Gait {
  /** How far ahead of its place, and behind it, a foot is put down at most,
   *  walking and running. */
  reach: { walk: number; run: number };
  /** The most steps a second its legs take, walking and running. */
  quick: { walk: number; run: number };
  /** How high the body rises between two steps, walking and running. */
  rises: { walk: number; run: number };
  /** How high a foot is lifted, walking and running. */
  lifts: { walk: number; run: number };
  /** It hovers: it takes no steps, and its feet stay where they hang. */
  glides?: boolean;
}

export interface Going {
  /** How far it went over the ground since the last frame. */
  dx: number;
  dy: number;
  /** It goes by its own feet (not pushed, not standing). */
  walks: boolean;
  /** Its feet are its own to place: not in a jump, a dash, a seat. */
  onFeet: boolean;
  /** Where its two feet stand at rest, from the body's middle. */
  stands: readonly [number, number];
  /** How long it takes over a step (s), where somebody has timed them: its
   *  steps are then as long as that makes them. Unset, its legs say. */
  every?: number;
  /** Drawn from its side: both feet then keep to one line under the body. */
  lateral: boolean;
}

export interface Foot {
  /** Where the foot is, from where it stands at rest. */
  x: number;
  y: number;
  /** The line it walks on, from where it stands at rest: its hip comes over
   *  that, so that the leg reaches as far ahead of it as behind. */
  line: number;
  /** How high it is over the ground. */
  up: number;
  /** On the ground, and staying there. */
  down: boolean;
}

export interface Stride {
  /** How much of the legs is the walk's, 0 to 1: the rest is the pose's. */
  share: number;
  feet: readonly [Foot, Foot];
  /** How high the body is over where it stands. */
  rise: number;
  /** The arms' swing: 1 with the first foot ahead, -1 with the second. */
  arms: number;
  /** How far into its stride it is, 0 standing to 1. */
  going: number;
  /** How much of a run it is, 0 to 1. */
  run: number;
  /** The way it goes, eased as it turns. */
  toX: number;
  toY: number;
}

/** A step's shortest reach, and by which speed it is all of it (units/s). */
const SHORT = 0.62;
const FULL_BY = 60;
/** A walker's foot is on the ground so much of the time, both feet at once
 *  in between; and the least a runner's is, so that it is seen to land. */
const WALK_DOWN = 0.6;
const LEAST_DOWN = 0.2;
/** Walks more on one line than it stands: from the side, from the front. */
const NARROWS = { side: 0.8, front: 0.3 };
/** The body is lowest so soon after a foot lands (of two steps), at most. */
const LOWEST = 0.11;
/** A walk becomes a run from this speed on, over so much more. */
const RUNS = { from: 70, over: 120 };
/** Slower than this it stands (units/s). */
const STILL = 5;
/** How long a foot takes home once it stops (s), and from how far off. */
const HOME = 0.17;
const NEAR_HOME = 0.7;
/** A timed step is at most so many reaches long. */
const LONGEST = 1.25;
/** A foot can trail no further than so many reaches: then it slips. */
const TRAILS = 1.45;

const clamp = (v: number, low = 0, high = 1) =>
  v < low ? low : v > high ? high : v;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => k * k * (3 - 2 * k);
/** How much of the way to go is gone in `dt`, easing in over `over` seconds. */
const toward = (dt: number, over: number) => 1 - Math.exp(-dt / over);

/** How far a foot in the air is on its way, 0 to 1, `k` of its time gone: it
 *  still trails a moment as it leaves the ground. */
const swung = (k: number) => smooth(k) - 0.45 * k * (1 - k) ** 2;
/** And how far past its place it swings before it comes back to it, so that it
 *  meets the ground as still as the ground is, and doesn't skid on to it: of
 *  what the body goes meanwhile. */
const comesBack = (k: number) => k * k * (1 - k);
/** How long that takes to follow a turn (s). */
const TURNS_OVER = 0.08;
/** And how long the hips take over the line they walk on, and back (s). */
const LINES_UP = 0.07;

export class Walk {
  private readonly feet: [Foot, Foot] = [
    { x: 0, y: 0, line: 0, up: 0, down: true },
    { x: 0, y: 0, line: 0, up: 0, down: true },
  ];
  /** How far through its two steps, 0 to 1: the first foot lands at 0. */
  private phase = 0;
  /** How it goes over the ground, eased (units/s). */
  private vx = 0;
  private vy = 0;
  private toX = 1;
  private toY = 0;
  /** The same, following a turn: where a foot swings past its place. */
  private pastX = 0;
  private pastY = 0;
  private going = 0;
  private share = 0;
  private rise = 0;
  private run = 0;
  /** The foot on its way home as it stops, and how much of its time is gone. */
  private homing = -1;
  private gone = 0;
  private stepping = false;

  constructor(private readonly gait: Gait) {}

  /** One frame of `dt` seconds. Nothing, once it stands. */
  step(dt: number, now: Going): Stride | undefined {
    if (dt <= 0) return this.share ? this.stride() : undefined;
    const ease = toward(dt, 0.06);
    this.vx += (now.dx / dt - this.vx) * ease;
    this.vy += (now.dy / dt - this.vy) * ease;
    const speed = Math.hypot(this.vx, this.vy),
      walks = now.walks && now.onFeet && speed > STILL;
    if (speed > STILL) {
      this.toX = this.vx / speed;
      this.toY = this.vy / speed;
    }
    if (walks) this.run = smooth(clamp((speed - RUNS.from) / RUNS.over));
    this.going += ((walks ? 1 : 0) - this.going) * toward(dt, 0.09);
    if (this.gait.glides) this.settle();
    else if (walks) this.walkOn(dt, now, speed);
    else if (now.onFeet) this.comeHome(dt, now);
    else this.settle();
    const home = !walks && this.homing < 0 && this.going < 0.02,
      wants = now.onFeet && !home ? 1 : 0;
    this.share = clamp(this.share + (wants ? dt : -dt) / 0.08);
    if (!this.share) {
      this.settle();
      this.going = this.rise = 0;
      return undefined;
    }
    return this.stride();
  }

  private stride(): Stride {
    const { share, feet, rise, going, run, toX, toY } = this;
    return {
      ...{ share, feet, rise, going, run, toX, toY },
      arms: this.gait.glides ? 0 : Math.cos(this.phase * TAU) * going,
    };
  }

  /** Both feet put down where they stand at rest. */
  private settle() {
    for (const foot of this.feet)
      Object.assign(foot, { x: 0, y: 0, line: 0, up: 0, down: true });
    this.homing = -1;
    this.stepping = false;
  }

  private walkOn(dt: number, now: Going, speed: number) {
    const { gait, feet } = this,
      run = this.run,
      longest = mix(gait.reach.walk, gait.reach.run, run),
      { every } = now,
      reach = every
        ? Math.min(longest * LONGEST, WALK_DOWN * speed * every)
        : longest *
          mix(SHORT, 1, clamp(speed / FULL_BY)) *
          mix(0.75, 1, this.going),
      // The pace its legs would need to walk it, if they are that quick.
      quick = mix(gait.quick.walk, gait.quick.run, run),
      pace = every ? 1 / every : Math.min(quick, (WALK_DOWN * speed) / reach),
      down = clamp((reach * pace) / speed, LEAST_DOWN, WALK_DOWN),
      // Too fast even for that, a foot slips under it.
      grip = Math.min(1, (reach * pace) / (down * speed)),
      lines = now.stands.map(
        (x) => -x * (now.lateral ? NARROWS.side : NARROWS.front),
      );
    if (!this.stepping) this.setOff(down, reach, lines);
    this.phase = (this.phase + (dt * pace) / 2) % 1;
    const lift = mix(gait.lifts.walk, gait.lifts.run, run) * this.going;
    // (A runner's lands as it flies: nobody sees it skid.)
    const past = ((speed * 2 * (1 - down)) / pace) * (1 - run),
      { pastX, pastY } = this,
      turns = toward(dt, TURNS_OVER);
    this.pastX += (this.toX * past - pastX) * turns;
    this.pastY += (this.toY * past - pastY) * turns;
    feet.forEach((foot, i) => {
      const at = (this.phase + i * 0.5) % 1,
        line = lines[i]!;
      foot.line += (line - foot.line) * toward(dt, LINES_UP);
      if (at < down) {
        foot.x -= now.dx * grip;
        foot.y -= now.dy * grip;
        const far = Math.hypot(foot.x - line, foot.y),
          most = longest * TRAILS;
        if (far > most) {
          foot.x = line + ((foot.x - line) * most) / far;
          foot.y *= most / far;
        }
        foot.up = 0;
        foot.down = true;
        return;
      }
      const k = (at - down) / (1 - down),
        was = Math.max(0, k - (dt * pace) / 2 / (1 - down)),
        // So much of what is left of its way, wherever it is and lands.
        part = clamp(1 - (1 - swung(k)) / (1 - swung(was)), -0.5, 1),
        [before, after] = [comesBack(was), comesBack(k)];
      foot.x -= pastX * before;
      foot.y -= pastY * before;
      foot.x += (line + this.toX * reach - foot.x) * part + this.pastX * after;
      foot.y += (this.toY * reach - foot.y) * part + this.pastY * after;
      foot.up = Math.sin(Math.PI * k ** 0.85) ** 1.2 * lift;
      foot.down = false;
    });
    // Down on the leg that takes it, up between two steps: once a step.
    const lowest = Math.min(LOWEST, down / 2),
      high = 0.5 - 0.5 * Math.cos((this.phase - lowest) * 2 * TAU);
    this.rise = mix(gait.rises.walk, gait.rises.run, run) * high * this.going;
  }

  /** From standing: the foot that is further back goes first, and the other
   *  has as much of its step left as it stands ahead. */
  private setOff(down: number, reach: number, lines: readonly number[]) {
    const [a, b] = this.feet.map(
        (foot, i) => (foot.x - lines[i]!) * this.toX + foot.y * this.toY,
      ) as [number, number],
      first = this.homing >= 0 ? this.homing : a <= b ? 0 : 1,
      ahead = first ? a : b,
      // (Never so little that the first foot is not yet off the ground.)
      done = Math.max(
        down - 0.48,
        down * clamp((reach - ahead) / (2 * reach), 0, 0.5),
      );
    this.phase = (done + (first ? 0 : 0.5)) % 1;
    this.pastX = this.pastY = 0;
    this.homing = -1;
    this.stepping = true;
  }

  /** Stopped: one foot after the other takes a small step home. */
  private comeHome(dt: number, now: Going) {
    this.stepping = false;
    this.rise -= this.rise * toward(dt, 0.07);
    const { feet } = this;
    for (const foot of feet) foot.line -= foot.line * toward(dt, LINES_UP);
    if (this.homing < 0) {
      const off = feet.map((f) =>
        f.up > 0.05 ? 99 : Math.hypot(f.x, f.y),
      ) as [number, number];
      const next = off[0] >= off[1] ? 0 : 1;
      if (off[next] < NEAR_HOME) {
        for (const foot of feet) {
          foot.x -= foot.x * toward(dt, 0.05);
          foot.y -= foot.y * toward(dt, 0.05);
          foot.up = 0;
          foot.down = true;
        }
        return;
      }
      this.homing = next;
      this.gone = 0;
    }
    const was = this.gone;
    this.gone = Math.min(1, was + dt / HOME);
    feet.forEach((foot, i) => {
      if (i !== this.homing) {
        // The other one stands, or comes down where it is. (Pushed, a body
        // slides on still feet.)
        if (now.walks) {
          foot.x -= now.dx;
          foot.y -= now.dy;
        }
        foot.up -= foot.up * toward(dt, 0.03);
        foot.down = foot.up < 0.05;
        return;
      }
      const part = 1 - (1 - smooth(this.gone)) / (1 - smooth(was) || 1);
      foot.x -= foot.x * part;
      foot.y -= foot.y * part;
      foot.up = Math.max(
        foot.up * (1 - part),
        Math.sin(Math.PI * this.gone) * this.gait.lifts.walk * 0.7,
      );
      foot.down = false;
    });
    if (this.gone >= 1) {
      Object.assign(feet[this.homing]!, { x: 0, y: 0, up: 0, down: true });
      this.homing = -1;
    }
  }
}
