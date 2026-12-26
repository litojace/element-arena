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

/**
 * Steps every STEP ms, each handed over `late` ms after it is due, the
 * fighter moving `moves[n]` px on step n; drawn every `frame` ms. The drawn
 * x each frame (from 300 ms in, once running).
 */
function drawnRun(
  moves: (n: number) => number,
  late: number | ((n: number) => number),
  frame = 16.4,
) {
  const lateBy = typeof late === "number" ? () => late : late;
  const draw = new PredictedDraw(STEP);
  const xs: number[] = [];
  let x = 0,
    due = 0,
    n = 0;
  for (let now = 0; now < 1500; now += frame) {
    while (due + lateBy(n) <= now) {
      x += moves(n++);
      draw.step(x, 450, due);
      due += STEP;
    }
    if (now > 300) xs.push(draw.sample(now)!.x);
  }
  return xs;
}

describe("drawing your own fighter past a late step", () => {
  // Recorded 15 Dec 2026 (fighter-draw-smooth.spec.ts, 4 of 40 runs on a
  // busy page): steps handed over about 12 ms late, so the drawing ran on
  // past the last one; a snapshot then took back a step the server had
  // folded, the next step went nowhere, and the fighter was drawn 0.2 to
  // 2.7 px back in one frame, mid-run.
  it("never draws it going back while it runs, when a step comes in short", () => {
    for (const late of [12, 24, 30]) {
      const xs = drawnRun((n) => (n === 30 ? 0 : 9), late);
      for (let i = 1; i < xs.length; i++)
        expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(0);
      // …and it still runs at its speed: 9 px a step, on the whole.
      expect((xs.at(-1)! - xs[0]) / ((xs.length - 1) * 16.4)).toBeGreaterThan(
        (9 / STEP) * 0.9,
      );
    }
  });
  it("waits out a step that goes nowhere when the one after it is late too", () => {
    // Recorded too: steps 12 ms late, the one after the short step 26 ms.
    for (const late of [26, 32]) {
      const xs = drawnRun(
        (n) => (n === 30 ? 0 : 9),
        (n) => (n === 31 ? late : 12),
      );
      for (let i = 1; i < xs.length; i++)
        expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(0);
    }
  });
  it("comes to rest on the last step when it stops, without a jump back", () => {
    // Steps 24 ms late: it had run on 2/3 of a step (6 px) past the last
    // one; drawn back in one frame, that was a 4.5 px jerk.
    const xs = drawnRun((n) => (n < 30 ? 9 : 0), 24);
    for (let i = 1; i < xs.length; i++)
      expect(xs[i] - xs[i - 1]).toBeGreaterThan(-2);
    expect(xs.at(-1)).toBeCloseTo(270, 5);
  });
  it("turns back at once when the steps turn back", () => {
    const xs = drawnRun((n) => (n < 30 ? 9 : -9), 12);
    // Step 30 (the first back) is due at 1000 ms and drawn from 1033 ms.
    const turn = xs.findIndex((_, i) => i > 0 && xs[i] < xs[i - 1]);
    const frameAt = 300 + 16.4 * (turn + 1);
    expect(frameAt).toBeLessThan(30 * STEP + STEP * 2 + 20);
  });
});

/**
 * Running right at 270 px/s, drawn at 60 fps, hit by pushes (`at` ms:
 * `dx`, `dy`): each comes in with the step after it, as a snapshot's
 * replay brings it, shoved or not. The drawn x and y every frame.
 */
function pushedRun(
  pushes: { at: number; dx: number; dy: number }[],
  shove: boolean,
  late = 0,
) {
  const draw = new PredictedDraw(STEP);
  const frames: { now: number; x: number; y: number }[] = [];
  let x = 0,
    y = 450,
    due = 0;
  const left = [...pushes];
  for (let now = 0; now < 1500; now += 1000 / 60) {
    while (due + late <= now) {
      x += 270 / 30;
      while (left.length && left[0].at <= due) {
        const p = left.shift()!;
        x += p.dx;
        y += p.dy;
        if (shove) draw.shove(p.dx, p.dy);
      }
      draw.step(x, y, due);
      due += STEP;
    }
    const at = draw.sample(now);
    if (at) frames.push({ now, ...at });
  }
  return frames;
}
const moves = (frames: { x: number; y: number }[]) =>
  frames.slice(1).map((f, i) => ({
    dx: f.x - frames[i].x,
    dy: f.y - frames[i].y,
  }));

describe("drawing a hit's knockback on your own fighter", () => {
  it("shoves it over about 100 ms, never back, where a jump used to cross one step", () => {
    const push = [{ at: 600, dx: 0, dy: 20 }];
    const jumped = moves(pushedRun(push, false)).map((m) => m.dy);
    const shoved = moves(pushedRun(push, true)).map((m) => m.dy);
    // Before: the whole 20 px in two frames.
    expect(jumped.filter((d) => d > 0.01).length).toBeLessThanOrEqual(2);
    // Now: over 6 frames (100 ms), easing out, and never back.
    const going = shoved.filter((d) => d > 0.01);
    expect(going.length).toBeGreaterThanOrEqual(5);
    expect(going.length).toBeLessThanOrEqual(7);
    for (const d of shoved) expect(d).toBeGreaterThanOrEqual(-1e-9);
    for (let i = 1; i < going.length; i++)
      expect(going[i]).toBeLessThanOrEqual(going[i - 1] + 1e-9);
    expect(Math.max(...going)).toBeLessThan(Math.max(...jumped));
    // And it ends where the push put it, as the steps do.
    const end = pushedRun(push, true).at(-1)!;
    expect(end.y).toBeCloseTo(470, 6);
    expect(end.x).toBeCloseTo(pushedRun(push, false).at(-1)!.x, 6);
  });

  it("goes on running evenly while it is shoved", () => {
    for (const m of moves(pushedRun([{ at: 600, dx: 0, dy: 20 }], true)).slice(
      15,
    ))
      expect(m.dx).toBeCloseTo(270 / 60, 1);
  });

  it("shoves a long push too, rather than drawing it at once", () => {
    const frames = pushedRun([{ at: 600, dx: 0, dy: 400 }], true);
    const dy = moves(frames).map((m) => m.dy);
    expect(Math.max(...dy)).toBeLessThan(400 * 0.35);
    expect(frames.at(-1)!.y).toBeCloseTo(850, 6);
    // Without it, the 400 px step is drawn at once.
    expect(
      Math.max(
        ...moves(pushedRun([{ at: 600, dx: 0, dy: 400 }], false)).map(
          (m) => m.dy,
        ),
      ),
    ).toBeCloseTo(400, 0);
  });

  it("carries on from where it is drawn when a second push comes mid-shove", () => {
    const dy = moves(
      pushedRun(
        [
          { at: 600, dx: 0, dy: 20 },
          { at: 640, dx: 0, dy: 20 },
        ],
        true,
      ),
    ).map((m) => m.dy);
    for (const d of dy) expect(d).toBeGreaterThanOrEqual(-1e-9);
    // No restart: no frame moves more than the first push's first frame
    // plus the second's.
    expect(Math.max(...dy)).toBeLessThan(2 * 20 * 0.35);
  });

  it("pushed back against the way it runs, moves back smoothly instead of waiting and jumping", () => {
    const dx = moves(pushedRun([{ at: 600, dx: -20, dy: 0 }], true)).map(
      (m) => m.dx,
    );
    for (const d of dx) expect(Math.abs(d)).toBeLessThan(6);
  });

  it("starts the shove from the first frame that draws it, when the step is handed over late", () => {
    const dy = moves(pushedRun([{ at: 600, dx: 0, dy: 20 }], true, 20)).map(
      (m) => m.dy,
    );
    expect(Math.max(...dy)).toBeLessThan(20 * 0.35);
    for (const d of dy) expect(d).toBeGreaterThanOrEqual(-1e-9);
  });

  it("forgets a shove on a reset", () => {
    const draw = new PredictedDraw(STEP);
    draw.step(100, 200, 0);
    draw.shove(0, 50);
    draw.reset();
    draw.step(300, 400, STEP);
    expect(draw.sample(STEP + 1)).toEqual({ x: 300, y: 400 });
  });
});
