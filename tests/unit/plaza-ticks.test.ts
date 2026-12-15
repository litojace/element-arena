import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { plazaTicker } from "../visual/harness/plaza-ticks";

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
});
