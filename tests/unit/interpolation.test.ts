import { describe, it, expect } from "vitest";
import {
  INTERPOLATION,
  InterpolationBuffer,
} from "../../apps/client/src/networking/interpolation";
import { struckBody } from "../../apps/client/src/battle/ride-slide";
import { Arena } from "../../apps/server/src/simulation";
it("interpolates remote movement on the server timeline and wraps facing angles", () => {
  const a = new Arena("ABC123");
  const p = a.add("one", "One");
  const b = new InterpolationBuffer();
  p.x = 100;
  p.angle = 3.1;
  a.time = 0;
  b.add(a.snapshot(), 1000);
  p.x = 200;
  p.angle = -3.1;
  a.time = 0.2;
  b.add(a.snapshot(), 1200);
  // Drawn the initial delay behind the clock: halfway (server time 0.1)
  // when the clock reads 0.1 s plus that delay past the first arrival.
  const halfway = 1000 + (0.1 + INTERPOLATION.initial) * 1000;
  expect(b.sample("one", halfway)!.x).toBeCloseTo(150);
  expect(Math.abs(b.sample("one", halfway)!.angle)).toBeCloseTo(Math.PI);
  expect(b.sample("one", 2000)!.x).toBe(200);
});
it("bounds buffered snapshots and clears across round transitions", () => {
  const a = new Arena("ABC123");
  a.add("one", "One");
  const b = new InterpolationBuffer();
  for (let i = 0; i < 100; i++) {
    a.time = i / 30;
    b.add(a.snapshot(), (i * 1000) / 30);
  }
  // About 0.8 s of history at 30 snapshots a second.
  expect(b.frames).toHaveLength(24);
  b.clear();
  expect(b.sample("one", 2000)).toBeUndefined();
});

it("does not move remote fighters backwards when an otherwise ordered packet arrives late", () => {
  const arena = new Arena("JITTER");
  const p = arena.add("remote", "Remote");
  const buffer = new InterpolationBuffer();
  const add = (time: number, received: number) => {
    arena.time = time;
    p.x = time * 1000;
    buffer.add(arena.snapshot(), received);
  };
  add(0, 1000);
  add(0.066, 1066);
  const before = buffer.sample("remote", 1219)!.x;
  add(0.133, 1220); // 87ms more arrival delay than the preceding frame
  const after = buffer.sample("remote", 1220)!.x;
  expect(after).toBeGreaterThanOrEqual(before);
  // It heads for the 120px target at a bounded speed rather than jumping.
  expect(after).toBeGreaterThan(115);
  expect(after).toBeLessThanOrEqual(120);
  // ...and settles on the newest frame (no velocity to extrapolate here).
  expect(buffer.sample("remote", 1300)!.x).toBeCloseTo(133, 0);
});
it("keeps the playhead monotonic as the arrival window changes and resets it for another round", () => {
  const arena = new Arena("JITTER"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  let position = 0;
  for (let i = 0; i < 50; i++) {
    arena.time = i / 15;
    p.x = i * 10;
    const received = 1000 + (i * 1000) / 15 + (i > 12 ? 60 : 0) + (i % 3) * 10;
    b.add(arena.snapshot(), received);
    const next = b.sample("remote", received)!.x;
    expect(next).toBeGreaterThanOrEqual(position);
    position = next;
  }
  b.clear();
  arena.time = 0;
  p.x = 10;
  b.add(arena.snapshot(), 5000);
  expect(b.sample("remote", 5000)!.x).toBe(10);
});

/** A remote fighter running right at 240 px/s, snapshots every 1/15 s. */
function stream(lateness: (i: number) => number, count = 90) {
  const arena = new Arena("ADAPT"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  const arrivals: number[] = [];
  for (let i = 0; i < count; i++) {
    arena.time = i / 15;
    p.x = 100 + 240 * arena.time;
    p.vx = 240;
    const received = Math.max(
      arrivals.at(-1) ?? 0,
      1000 + (i * 1000) / 15 + lateness(i),
    );
    arrivals.push(received);
    b.add(arena.snapshot(), received);
  }
  return { b, arrivals };
}
it("plays close to the minimum delay on a steady connection", () => {
  const { b } = stream(() => 3);
  expect(b.delay).toBeGreaterThanOrEqual(INTERPOLATION.min);
  expect(b.delay).toBeLessThan(0.09);
});
it("buys more delay on a jittery connection, never beyond the maximum", () => {
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const jittery = stream(() => random() * 90).b;
  expect(jittery.delay).toBeGreaterThan(0.12);
  expect(jittery.delay).toBeLessThanOrEqual(INTERPOLATION.max);
  const awful = stream((i) => (i % 5 === 0 ? 900 : 0)).b;
  expect(awful.delay).toBe(INTERPOLATION.max);
});
it("fast-forwards smoothly after a stall instead of teleporting", () => {
  const arena = new Arena("STALL"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  let now = 1000,
    last: number | undefined,
    biggest = 0;
  for (let frame = 0; frame < 240; frame++) {
    now += 1000 / 60;
    // Snapshots every 4 frames, except a 400 ms stall that then bursts.
    if (frame % 4 === 0 && !(frame > 60 && frame < 84)) {
      for (
        let t = Math.round((arena.time + 1 / 15) * 15);
        t <= frame / 4;
        t++
      ) {
        arena.time = t / 15;
        p.x = 100 + 240 * arena.time;
        p.vx = 240;
        b.add(arena.snapshot(), now);
      }
    }
    const x = b.sample("remote", now)?.x;
    if (x === undefined) continue;
    if (last !== undefined) {
      expect(x).toBeGreaterThanOrEqual(last);
      biggest = Math.max(biggest, x - last);
    }
    last = x;
  }
  // 240 px/s is 4 px a frame; the catch-up stays within the 1.6× limit.
  expect(biggest).toBeLessThan(4 * INTERPOLATION.fastest + 0.5);
});
it("extrapolates a starved opponent only a short, bounded step", () => {
  const arena = new Arena("EXTRA"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  for (let i = 0; i < 3; i++) {
    arena.time = i / 15;
    p.x = 100 + 1200 * arena.time; // dashing
    p.vx = 1200;
    b.add(arena.snapshot(), 1000 + (i * 1000) / 15);
  }
  const newest = 100 + 1200 * (2 / 15);
  const far = b.sample("remote", 5000)!.x;
  expect(far).toBeGreaterThan(newest);
  expect(far - newest).toBeLessThanOrEqual(
    INTERPOLATION.extrapolateReach + 1e-9,
  );
});
it("resumes from a backgrounded tab on the newest frames without rewinding", () => {
  const arena = new Arena("RESUME"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  const feed = (from: number, to: number, at: (i: number) => number) => {
    for (let i = from; i < to; i++) {
      arena.time = i / 15;
      p.x = 100 + i * 4;
      p.vx = 60;
      b.add(arena.snapshot(), at(i));
    }
  };
  feed(0, 30, (i) => 1000 + (i * 1000) / 15);
  const before = b.sample("remote", 3000)!.x;
  // Hidden for 20 s: nothing drawn; on return, queued snapshots burst in.
  feed(30, 330, () => 23000);
  const after = b.sample("remote", 23000)!.x;
  expect(after).toBeGreaterThan(before);
  // It jumps straight to the present (within the buffer), not replaying 20 s.
  expect(after).toBeGreaterThan(100 + 300 * 4);
  const next = b.sample("remote", 23017)!.x;
  expect(next).toBeGreaterThanOrEqual(after);
});

/**
 * A push as every other fighter's is drawn (measured-push.ts, battle/shove.ts):
 * snapshots 30 times a second, a push of `push` px in the one at tick 30, the
 * fighter standing, or running down at `vy` px/s.
 */
function pushed(options: {
  push: number;
  hz: number;
  jitter?: number;
  vy?: number;
  again?: number;
  blinkAt?: number;
}) {
  const { push, hz, jitter = 0, vy = 0, again, blinkAt } = options;
  const arena = new Arena("PUSH"),
    p = arena.add("remote", "Remote"),
    b = new InterpolationBuffer();
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const queue: { at: number; send: () => void }[] = [];
  let last = 0;
  for (let i = 0; i <= 60; i++) {
    const hit = i === 30 || i === again;
    const p0 = p.x;
    if (hit) p.x += push;
    if (i === blinkAt) p.x -= 500;
    arena.time = i / 30;
    p.y = 200 + vy * arena.time;
    p.vy = vy;
    const snap = structuredClone(arena.snapshot());
    last = Math.max(last, 1000 + (i * 1000) / 30 + random() * jitter);
    const at = last;
    queue.push({
      at,
      send: () =>
        b.add(
          snap,
          at,
          hit
            ? new Map([["remote", { x: push, y: 0, start: { x: p0, y: 0 } }]])
            : undefined,
        ),
    });
  }
  const drawn: { x: number; y: number; slid: number; sliding: boolean }[] = [];
  for (let now = 1000; now < last; now += 1000 / hz) {
    while (queue.length && queue[0].at <= now) queue.shift()!.send();
    const at = b.sample("remote", now);
    if (at)
      drawn.push({
        x: at.x,
        y: at.y,
        slid: b.slid("remote")?.x ?? 0,
        sliding: b.sliding("remote"),
      });
  }
  const steps = drawn.slice(1).map((d, i) => d.x - drawn[i].x);
  return { drawn, steps, start: drawn[0].x, end: p.x };
}
/** A blow's spot, and what is drawn on the body it struck, frame by frame. */
describe("what a hit puts on a body that slides", () => {
  /** Pushed 300 px at tick 30; `struck` says when and where the hit lands. */
  function onBody(struck: { tick: number; x: number }, before = 0) {
    const b = new InterpolationBuffer(),
      p = new Arena("PUSH"),
      them = p.add("remote", "Remote");
    if (before) them.x = 100 - before;
    let body: (() => { x: number }) | undefined;
    const off: number[] = [];
    for (let i = 0; i <= 45; i++) {
      p.time = i / 30;
      const start = { x: them.x, y: them.y };
      const by = i === 20 ? before : i === 30 ? 300 : 0;
      if (i === 0 && !before) them.x = 100;
      them.x += by;
      b.add(
        structuredClone(p.snapshot()),
        1000 + (i * 1000) / 30,
        by ? new Map([["remote", { x: by, y: 0, start }]]) : undefined,
      );
      const slides = {
        slidBy: (id: string) => b.slid(id),
        slidAt: (id: string, at: { x: number; y: number }) => b.slidAt(id, at),
      };
      if (i === struck.tick)
        body = struckBody(slides, {
          id: 1,
          at: p.time,
          kind: "hit",
          target: "remote",
          x: struck.x,
          y: them.y,
          color: 0,
        });
      for (let f = 0; f < 2; f++) {
        const at = b.sample("remote", 1000 + ((i + f / 2) * 1000) / 30)!;
        if (body) off.push(Math.abs(body().x - at.x));
      }
    }
    return Math.max(...off);
  }
  it("starts on it and stays on it", () => {
    // The push's own hit, struck where the body stood.
    expect(onBody({ tick: 30, x: 100 })).toBeLessThan(1e-6);
    // A burn that ticks while it slides: the server has it 300 px on.
    expect(onBody({ tick: 32, x: 400 })).toBeLessThan(1e-6);
    // A throw's hit is where it lands.
    expect(onBody({ tick: 30, x: 400 })).toBeLessThan(1e-6);
    // A number shown just before its first push.
    expect(onBody({ tick: 29, x: 100 })).toBeLessThan(1e-6);
    // Pushed before.
    expect(onBody({ tick: 32, x: 400 }, 80)).toBeLessThan(1e-6);
    expect(onBody({ tick: 29, x: 100 }, 80)).toBeLessThan(1e-6);
  });
});

describe("another fighter's push", () => {
  for (const hz of [30, 60, 120])
    for (const jitter of [0, 40])
      it(`slides at ${hz} Hz, ${jitter ? "late snapshots and all" : "steadily"}`, () => {
        for (const push of [20, 80, 300]) {
          const { steps, start, end, drawn } = pushed({ push, hz, jitter });
          expect(drawn.at(-1)!.x).toBeCloseTo(end, 3);
          expect(end - start).toBeCloseTo(push, 3);
          // Never back, and never most of the way in one frame.
          expect(Math.min(...steps)).toBeGreaterThan(-1e-6);
          const moving = steps.filter((s) => s > 0.01);
          const ms = push < 100 ? 100 : 175;
          expect((moving.length * 1000) / hz).toBeGreaterThan(ms - 1000 / hz);
          expect((moving.length * 1000) / hz).toBeLessThan(ms + 2000 / hz + 10);
          // Fast first, settling: each step no longer than the one before.
          for (let i = 1; i < moving.length; i++)
            expect(moving[i]).toBeLessThanOrEqual(moving[i - 1] + 1e-6);
        }
      });
  it("says how far it has slid, and that it is sliding, for what rides on it", () => {
    const { drawn, start } = pushed({ push: 80, hz: 60 });
    for (const [i, d] of drawn.entries()) {
      expect(d.slid).toBeCloseTo(d.x - start, 6);
      const moved = i > 0 && d.x - drawn[i - 1].x > 0.01;
      if (moved && d.x < start + 79.9) expect(d.sliding).toBe(true);
    }
    expect(drawn[0].sliding).toBe(false);
    expect(drawn.at(-1)!.sliding).toBe(false);
  });
  it("leaves its own running as it was", () => {
    const run = pushed({ push: 80, hz: 60, vy: 240 }),
      still = pushed({ push: 0, hz: 60, vy: 240 });
    run.drawn.forEach((d, i) => expect(d.y).toBeCloseTo(still.drawn[i].y, 6));
  });
  it("adds a second push to the first, and restarts nothing", () => {
    const { steps, start, end, drawn } = pushed({
      push: 80,
      hz: 60,
      again: 32,
    });
    expect(end - start).toBeCloseTo(160, 3);
    expect(drawn.at(-1)!.x).toBeCloseTo(end, 3);
    const moving = steps.filter((s) => s > 0.01);
    // One run of frames with no stop between the two pushes.
    const first = steps.findIndex((s) => s > 0.01);
    expect(steps.slice(first, first + moving.length)).toEqual(moving);
  });
  it("doesn't follow a fighter that blinks away mid-slide", () => {
    const { drawn, end } = pushed({ push: 300, hz: 120, blinkAt: 32 });
    expect(drawn.at(-1)!.x).toBeCloseTo(end, 3);
    // From the leap's own frames on it stands where it blinked to.
    const landed = drawn.findIndex((d) => Math.abs(d.x - end) < 0.01);
    for (const d of drawn.slice(landed)) expect(d.x).toBeCloseTo(end, 3);
  });
});
