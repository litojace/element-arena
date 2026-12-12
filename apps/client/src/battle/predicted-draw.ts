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
 */
interface Step {
  t: number;
  x: number;
  y: number;
}
export class PredictedDraw {
  private steps: Step[] = [];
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
    if (last && t <= last.t) this.steps.length = 0;
    this.steps.push({ t, x, y });
    if (this.steps.length > 12) this.steps.splice(0, this.steps.length - 12);
  }
  /** Where to draw it at `now`; undefined before the first step. */
  sample(now: number): { x: number; y: number } | undefined {
    const steps = this.steps;
    if (!steps.length) return undefined;
    const at = now - this.period;
    const first = steps[0],
      last = steps.at(-1)!;
    if (at <= first.t) return { x: first.x, y: first.y };
    if (at >= last.t) {
      // The step due next is late (a busy page): go on as the last step
      // went, for up to one step, so the wait doesn't show as a halt and a
      // double step. Stopped, the steps keep coming at the same place, so
      // the last step went nowhere and so does this.
      const prev = steps.at(-2);
      if (
        !prev ||
        Math.hypot(last.x - prev.x, last.y - prev.y) > this.snapBeyond
      )
        return { x: last.x, y: last.y };
      const k = Math.min(at - last.t, this.period) / (last.t - prev.t);
      return {
        x: last.x + (last.x - prev.x) * k,
        y: last.y + (last.y - prev.y) * k,
      };
    }
    let i = steps.length - 2;
    while (i > 0 && steps[i].t > at) i--;
    const a = steps[i],
      b = steps[i + 1];
    if (Math.hypot(b.x - a.x, b.y - a.y) > this.snapBeyond)
      return { x: b.x, y: b.y };
    const k = (at - a.t) / (b.t - a.t);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
  /** A new match, round or fighter: the next step is drawn where it is. */
  reset() {
    this.steps.length = 0;
  }
}
