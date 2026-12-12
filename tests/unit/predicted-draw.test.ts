import { describe, expect, it } from "vitest";
import { PredictedDraw } from "../../apps/client/src/battle/predicted-draw";

const STEP = 1000 / 30;
/**
 * A fighter running at 270 px/s, predicted 30 times a second (each step at
 * its deadline, but handed over up to `late` ms after it) and drawn at
 * `fps`: the world distance it is drawn moving each frame.
 */
function frameSteps(fps: number, late = 0) {
  const draw = new PredictedDraw(STEP);
  const steps: number[] = [];
  let x = 0,
    due = 0,
    n = 0,
    last: number | undefined;
  for (let now = 0; now < 2000; now += 1000 / fps) {
    // Steps handed over by now: due, plus how late this one is.
    while (due + (n % 3 === 1 ? late : 0) <= now) {
      x += 270 / 30;
      draw.step(x, 450, due);
      due += STEP;
      n++;
    }
    const at = draw.sample(now)!.x;
    if (last !== undefined && now > 200) steps.push(at - last);
    last = at;
  }
  return steps;
}

describe("drawing your own fighter between prediction steps", () => {
  for (const fps of [60, 120])
    it(`moves it the same distance every frame while running straight (${fps} fps)`, () => {
      for (const s of frameSteps(fps)) expect(s).toBeCloseTo(270 / fps, 1);
    });
  it("doesn't show steps a busy page sends late or two at once", () => {
    // Every third step handed over 25 ms late (with the next, in one wake).
    for (const s of frameSteps(60, 25)) expect(s).toBeCloseTo(270 / 60, 1);
  });
  it("starts where the first step is, follows a stop, and snaps across a respawn", () => {
    const draw = new PredictedDraw(STEP);
    expect(draw.sample(0)).toBeUndefined();
    draw.step(100, 200, 0);
    expect(draw.sample(5)).toEqual({ x: 100, y: 200 });
    draw.step(109, 200, STEP);
    // One step behind: half way between them at 1.5 steps.
    expect(draw.sample(STEP * 1.5)!.x).toBeCloseTo(104.5);
    // Stopped, the steps keep coming at the same place: it stays.
    draw.step(109, 200, STEP * 2);
    draw.step(109, 200, STEP * 3);
    expect(draw.sample(STEP * 5)).toEqual({ x: 109, y: 200 });
    // A respawn across the court is drawn there at once.
    draw.step(1400, 700, STEP * 6);
    draw.step(1400, 700, STEP * 7);
    expect(draw.sample(STEP * 7 + 1)).toEqual({ x: 1400, y: 700 });
    draw.reset();
    expect(draw.sample(STEP * 8)).toBeUndefined();
  });
  it("trails the newest step by one step's time, and runs on for at most one step when the next is late", () => {
    const draw = new PredictedDraw(STEP);
    draw.step(0, 0, 0);
    draw.step(9, 0, STEP);
    expect(draw.sample(STEP * 2)).toEqual({ x: 9, y: 0 });
    // Late: on as the last step went…
    expect(draw.sample(STEP * 2.5)!.x).toBeCloseTo(13.5);
    // …never more than one step's worth.
    expect(draw.sample(STEP * 10)!.x).toBeCloseTo(18);
  });
  it("starts afresh when the input clock does", () => {
    const draw = new PredictedDraw(STEP);
    draw.step(0, 0, 1000);
    draw.step(9, 0, 1000 + STEP);
    // The clock restarted (a hidden page coming back): earlier deadline.
    draw.step(500, 0, 400);
    expect(draw.sample(400 + STEP)).toEqual({ x: 500, y: 0 });
  });
});
