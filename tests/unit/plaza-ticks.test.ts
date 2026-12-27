import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { PLAZA_FISHING, PLAZA_SPOTS } from "../../packages/shared/src/plaza";
import {
  PLAZA_STARVED_MS,
  holdBite,
  plazaClock,
  plazaTicker,
} from "../visual/harness/plaza-ticks";

const T0 = Date.parse("2026-12-05T18:00:00Z");
/** The real clock (ms after T0): when an input reaches the server. */
let real = 0;
function walker() {
  const world = new PlazaWorld(
    () => 0.5,
    () => T0 + real,
  );
  world.join(
    "me",
    "acc",
    {
      name: "Me",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    },
    T0,
  );
  Object.assign(world.bodyOf("me")!, { x: 600, y: 1300 });
  return world;
}

// The visual harness runs the real PlazaWorld in the page, on the page's
// thread: a page drawing a frame every second or two holds its ticks back.
// The game server never waits on a browser, so the harness must play that
// time as the server would have, or the browser's walk and the server's copy
// part (the dock walk ended on the bank on CI, #941).
describe("the harness's server ticks (plaza-ticks.ts)", () => {
  it("walks a late tick's whole gap, as steady 50 ms ticks do", () => {
    const steady = walker(),
      late = walker(),
      tickTo = plazaTicker(late, () => {});
    for (const w of [steady, late]) w.step(0.05, T0);
    tickTo(T0);
    for (const w of [steady, late]) w.input("me", 0.25, 0.05);
    for (let t = 50; t <= 1700; t += 50) steady.step(0.05, T0 + t);
    // One tick 1.65 s late (more than PlazaWorld.step moves in one step).
    tickTo(T0 + 1700);
    const a = steady.bodyOf("me")!,
      b = late.bodyOf("me")!;
    expect(a.x - 600).toBeGreaterThan(90);
    expect(b.x).toBeCloseTo(a.x, 6);
    expect(b.y).toBeCloseTo(a.y, 6);
  });

  it("plays timed inputs inside the gap at their moments", () => {
    const steady = walker(),
      late = walker(),
      tickTo = plazaTicker(late, () => {});
    real = 0;
    for (const w of [steady, late]) {
      w.step(0.05, T0);
      // The browser's clock (t) and lead: inputs play at t + lead.
      w.input("me", 0, 0, { s: 1, t: 0 });
    }
    tickTo(T0);
    for (let t = 50; t <= 1000; t += 50) steady.step(0.05, T0 + t);
    tickTo(T0 + 1000);
    // Walk for 600 ms, then stop. The real server ticks between the two;
    // the harness's waits behind a long frame until after both.
    real = 1000;
    for (const w of [steady, late]) w.input("me", 0.3, 0, { s: 2, t: 1000 });
    for (let t = 1050; t <= 1600; t += 50) steady.step(0.05, T0 + t);
    real = 1600;
    for (const w of [steady, late]) w.input("me", 0, 0, { s: 3, t: 1600 });
    for (let t = 1650; t <= 3000; t += 50) steady.step(0.05, T0 + t);
    tickTo(T0 + 3000);
    const a = steady.bodyOf("me")!,
      b = late.bodyOf("me")!;
    expect(a.x - 600).toBeCloseTo(0.3 * 240 * 0.6, 0);
    expect(b.x).toBeCloseTo(a.x, 6);
  });

  it("a clock moved far on (a test's fake clock) is one step, not a flood", () => {
    const world = walker();
    let steps = 0;
    const step = world.step.bind(world);
    world.step = (dt, now) => {
      steps++;
      return step(dt, now);
    };
    const tickTo = plazaTicker(world, () => {});
    tickTo(T0);
    tickTo(T0 + 3_600_000);
    expect(steps).toBe(2);
  });

  it("holds a bite all through a late tick's gap, and lets it go when told", () => {
    const world = walker(),
      { x, y } = PLAZA_SPOTS.find((s) => s.id === "fish")!,
      notes: string[] = [];
    let held = true;
    Object.assign(world.bodyOf("me")!, { x, y });
    const tickTo = plazaTicker(
      world,
      (e) => e.type === "fish" && notes.push(e.note.state),
      (at) => held && holdBite(world, "me", at),
    );
    tickTo(T0);
    expect(world.cast("me", T0).ok).toBe(true);
    // One late tick: the fish bites in its gap, and its window passes.
    const gap = PLAZA_FISHING.biteMaxMs + 3_000;
    tickTo(T0 + gap);
    expect(notes).toEqual(["bite"]);
    held = false;
    tickTo(T0 + gap + 3_000);
    expect(notes).toEqual(["bite", "gone"]);
  });
});

// A page whose frames fill its thread starves its timers, and the harness's
// server with them: a test's teleport reached the browser 27 s late while
// the Plaza drew a frame every 1.4 s (the issue #1458). The frames run a
// starved tick themselves.
describe("the harness's server clock (plazaClock)", () => {
  function clock() {
    const ran: [number, boolean][] = [];
    let now = 1000,
      timer = () => {},
      frame = () => {};
    plazaClock((at, snapshot) => ran.push([at - 1000, snapshot]), {
      every: (ms, run) => {
        expect(ms).toBe(50);
        timer = run;
      },
      eachFrame: (run) => (frame = run),
      now: () => now,
    });
    return {
      ran,
      timer: (at: number) => ((now = 1000 + at), timer()),
      frame: (at: number) => ((now = 1000 + at), frame()),
    };
  }

  it("ticks on the timer, a snapshot every second tick; frames leave it alone", () => {
    const c = clock();
    for (let t = 50; t <= 200; t += 50) {
      c.frame(t - 34);
      c.frame(t - 17);
      c.timer(t);
    }
    expect(c.ran).toEqual([
      [50, false],
      [100, true],
      [150, false],
      [200, true],
    ]);
  });

  it("a frame runs a tick the timer is two ticks late with, snapshot and all", () => {
    const c = clock();
    c.timer(50);
    // The timer starves: frames every 1.4 s still tick and send.
    c.frame(149);
    c.frame(1400);
    c.frame(2800);
    expect(c.ran).toEqual([
      [50, false],
      [1400, true],
      [2800, true],
    ]);
    expect(PLAZA_STARVED_MS).toBe(100);
    // The timer comes back: frames stand down again.
    c.timer(2850);
    c.frame(2860);
    c.timer(2900);
    expect(c.ran.slice(3)).toEqual([
      [2850, true],
      [2900, false],
    ]);
  });
});
