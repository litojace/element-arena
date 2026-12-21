/**
 * Where to draw your own fighter between prediction steps (owner, 12 Dec
 * 2026: "does the camera jerk while the champion runs?").
 *
 * Your fighter is predicted on the input clock, one step per server tick
 * (RULES.tick, 30 a second: battle-input-clock.ts), but drawn every frame.
 * Drawing it by easing toward the newest step (τ 30 ms) made a staircase at
 * 60 frames a second: 5.7 then 3.3 world px, frame after frame, while the
 * camera scrolled the court evenly, so on screen the fighter shook by a
 * pixel or two every frame (measured, claude/camera-judder-data).
 *
 * Here it is drawn one step's time behind, between the two steps either
 * side of that moment, each at its deadline on the input clock (not when a
 * busy page got round to sending it). So it moves evenly at any frame rate,
 * a step sent late or two in one wake doesn't show (until it comes, the
 * fighter goes on as the last step went, for at most one step), and it
 * trails the newest step by one step (33 ms), as the ease did (τ 30 ms).
 *
 * Going on past a late step is a guess. When the step then comes in shorter
 * (a stop, or a snapshot taking back a step the server folded), the guess
 * was ahead of it, and drawing the step as it is pulled the fighter back a
 * fraction of a pixel in one frame, mid-run (fighter-draw-smooth.spec.ts,
 * 15 Dec 2026). So the drawing never goes back along the way it is running:
 * it waits where it is until the steps catch up, and once the fighter has
 * stopped it settles onto the step, easing over about one step's time.
 *
 * A hit's knockback is drawn as a shove (21 Dec 2026). The server moves a
 * hit fighter its push in one tick, and the phone learns of it a round
 * trip later, so your steps jumped by the push from one to the next: drawn
 * across one step (33 ms) or at once past `snapBeyond`, a hitch on every
 * Tide Needle. `shove` takes the push out of the steps from the next one
 * on and draws it apart, eased out over SHOVE_MS from the moment the jump
 * would have started to show: fast at first, settling at the end, never
 * back. A
 * second shove mid-ease adds to the first, so nothing restarts.
 */
interface Step {
  t: number;
  x: number;
  y: number;
}
/** A place between the steps, and the way the steps there go. */
interface Place {
  x: number;
  y: number;
  /** The steps' direction there (unit); 0, 0 where they stand still. */
  ux: number;
  uy: number;
  /** A jump drawn at once (a respawn, a blink, the first step). */
  jump: boolean;
}
/** Settling onto a stop ends this close to it (world px). */
const SETTLED = 0.05;
/** How long a shove (a hit's knockback) takes to be drawn (ms). */
export const SHOVE_MS = 100;
/**
 * A push being drawn: taken out of the steps from the one due at `t` on,
 * eased over SHOVE_MS from `start`, the first moment drawn where that step
 * counts (so a step handed over late doesn't start it part way).
 */
interface Shove {
  t: number;
  dx: number;
  dy: number;
  start?: number;
}
/** Eased out: fast at first, settling at the end (0 → 1, never back). */
export function shoveEase(k: number) {
  const left = 1 - Math.min(1, Math.max(0, k));
  return 1 - left * left;
}
export class PredictedDraw {
  private steps: Step[] = [];
  /** What the last sample drew, and when (the `at` clock). */
  private drawn?: { x: number; y: number; at: number };
  /** The way it last ran, and when the steps last went that way. */
  private heading?: { ux: number; uy: number; at: number };
  /** Pushes being drawn, and the one the next step will bring. */
  private shoves: Shove[] = [];
  private nextShove?: { dx: number; dy: number };
  /**
   * The steps are kept without the pushes (so a push is never a jump
   * between them): `shift` is every push taken out so far, `settled` the
   * ones drawn in full, added back as they are.
   */
  private shift = { x: 0, y: 0 };
  private settled = { x: 0, y: 0 };
  constructor(
    /** One prediction step, in ms (1000 / RULES.tick). */
    private readonly period: number,
    /** A step longer than this (a respawn, a blink) is drawn at once. */
    private readonly snapBeyond = 160,
  ) {}
  /** A predicted position, due at `t` (ms, the clock `sample` gets). */
  step(x: number, y: number, t: number) {
    const last = this.steps.at(-1);
    // A clock started afresh (a pause, a new fight): start from here.
    if (last && t <= last.t) this.forget();
    // The push this step brings is drawn apart, eased (a shove), but only
    // once there is a step before it to shove from.
    const push = this.nextShove;
    this.nextShove = undefined;
    if (push && this.steps.length) {
      this.shoves.push({ t, ...push });
      this.shift.x += push.dx;
      this.shift.y += push.dy;
    }
    this.steps.push({ t, x: x - this.shift.x, y: y - this.shift.y });
    if (this.steps.length > 12) this.steps.splice(0, this.steps.length - 12);
  }
  /**
   * The next step comes in pushed `dx`, `dy` by a hit (the server's
   * knockback): draw that push as a shove rather than a jump.
   */
  shove(dx: number, dy: number) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const was = this.nextShove ?? { dx: 0, dy: 0 };
    this.nextShove = { dx: was.dx + dx, dy: was.dy + dy };
  }
  /** Where to draw it at `now`; undefined before the first step. */
  sample(now: number): { x: number; y: number } | undefined {
    const at = now - this.period;
    const place = this.place(at);
    if (!place) return undefined;
    const drawn = this.noBacktrack(place, at);
    this.drawn = { ...drawn, at };
    return this.shoved(drawn, at);
  }
  /** A new match, round or fighter: the next step is drawn where it is. */
  reset() {
    this.forget();
  }
  private forget() {
    this.steps.length = 0;
    this.drawn = undefined;
    this.heading = undefined;
    this.shoves.length = 0;
    this.nextShove = undefined;
    this.shift = { x: 0, y: 0 };
    this.settled = { x: 0, y: 0 };
  }
  /** `drawn` (without the pushes) with each push as far on as it is drawn at `at`. */
  private shoved(drawn: { x: number; y: number }, at: number) {
    let x = drawn.x + this.settled.x,
      y = drawn.y + this.settled.y;
    for (let i = 0; i < this.shoves.length;) {
      const s = this.shoves[i];
      // From where the jump would have started: between the step before
      // and this one.
      if (s.start === undefined && at >= s.t - this.period) s.start = at;
      const k =
        s.start === undefined ? 0 : shoveEase((at - s.start) / SHOVE_MS);
      x += s.dx * k;
      y += s.dy * k;
      if (k < 1) i++;
      else {
        this.settled.x += s.dx;
        this.settled.y += s.dy;
        this.shoves.splice(i, 1);
      }
    }
    return { x, y };
  }
  /**
   * The drawing never goes back against the way the fighter runs: a step
   * that came in shorter than the guess past the last one waits where it is
   * drawn until the steps catch up. Sideways it follows the steps. Once the
   * steps have stood still for two steps' time, it settles onto them,
   * easing over about one step.
   */
  private noBacktrack(place: Place, at: number): { x: number; y: number } {
    const { drawn } = this;
    if (place.ux || place.uy) this.heading = { ux: place.ux, uy: place.uy, at };
    if (place.jump || !drawn) {
      if (place.jump) this.heading = undefined;
      return { x: place.x, y: place.y };
    }
    const heading = this.heading;
    const dx = place.x - drawn.x,
      dy = place.y - drawn.y;
    if (!heading) return { x: place.x, y: place.y };
    const along = dx * heading.ux + dy * heading.uy;
    if (along >= 0) return { x: place.x, y: place.y };
    // Behind where it is drawn, on the way it runs: wait. Up to two steps,
    // a step that went nowhere and a late one after it (run on for at most
    // one step).
    if (at - heading.at <= 2 * this.period)
      return {
        x: place.x - along * heading.ux,
        y: place.y - along * heading.uy,
      };
    // Stopped two steps' time: settle onto the steps, and rest on them once
    // a hair away.
    if (Math.hypot(dx, dy) < SETTLED) return { x: place.x, y: place.y };
    const k = 1 - Math.exp(-Math.max(0, at - drawn.at) / this.period);
    return { x: drawn.x + dx * k, y: drawn.y + dy * k };
  }
  /** Between the steps either side of `at` (the guess past the last). */
  private place(at: number): Place | undefined {
    const steps = this.steps;
    if (!steps.length) return undefined;
    const first = steps[0],
      last = steps.at(-1)!;
    if (at <= first.t) return still(first, true);
    if (at >= last.t) {
      // The step due next is late (a busy page): go on as the last step
      // went, for up to one step, so the wait doesn't show as a halt and a
      // double step. Stopped, the steps keep coming at the same place, so
      // the last step went nowhere and so does this.
      const prev = steps.at(-2);
      if (!prev) return still(last, false);
      if (Math.hypot(last.x - prev.x, last.y - prev.y) > this.snapBeyond)
        return still(last, true);
      const k = Math.min(at - last.t, this.period) / (last.t - prev.t);
      return between(prev, last, 1 + k);
    }
    let i = steps.length - 2;
    while (i > 0 && steps[i].t > at) i--;
    const a = steps[i],
      b = steps[i + 1];
    if (Math.hypot(b.x - a.x, b.y - a.y) > this.snapBeyond)
      return still(b, true);
    return between(a, b, (at - a.t) / (b.t - a.t));
  }
}

function still(s: Step, jump: boolean): Place {
  return { x: s.x, y: s.y, ux: 0, uy: 0, jump };
}

/** `k` of the way from `a` to `b` (past `b` when k > 1). */
function between(a: Step, b: Step, k: number): Place {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  return {
    x: a.x + dx * k,
    y: a.y + dy * k,
    ux: len ? dx / len : 0,
    uy: len ? dy / len : 0,
    jump: false,
  };
}
