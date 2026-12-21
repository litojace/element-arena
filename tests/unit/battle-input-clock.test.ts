import { describe, expect, it } from "vitest";
import {
  BattleInputClock,
  INPUT_CLOCK,
  type InputClockTimers,
} from "../../apps/client/src/battle-input-clock";
import { compareInputClock } from "../../scripts/perf/input-clock-comparison";

function timerHarness() {
  let now = 0;
  const jobs: { at: number; fn: () => void; cancelled?: boolean }[] = [];
  const timers: InputClockTimers = {
    now: () => now,
    setTimeout: (fn, ms) => {
      const job = { at: now + Math.max(1, ms), fn };
      jobs.push(job);
      return job;
    },
    clearTimeout: (handle) => {
      (handle as (typeof jobs)[number]).cancelled = true;
    },
  };
  const advance = (to: number) => {
    while (true) {
      jobs.sort((a, b) => a.at - b.at);
      const next = jobs[0];
      if (!next || next.at > to) break;
      jobs.shift();
      if (next.cancelled) continue;
      now = Math.max(now, next.at);
      next.fn();
    }
    now = to;
  };
  return {
    timers,
    jobs,
    advance,
    stall: (ms: number) => {
      now += ms;
    },
  };
}

describe("battle input deadlines", () => {
  it.each([20, 5])(
    "keeps input at 30 Hz when rendering is only %i Hz and the thread is available",
    (renderHz) => {
      const before = compareInputClock(0, true, 7, renderHz);
      const after = compareInputClock(0, false, 7, renderHz);
      expect(after.inputs).toBeGreaterThanOrEqual(1799);
      expect(after.pressToSendMs.p95).toBeLessThan(before.pressToSendMs.p95);
      expect(after.sentPresses).toBe(after.acceptedPresses);
    },
  );
  it.each([0, 50, 150, 250])(
    "keeps 30 Hz through %i ms stalls with real Phaser smoothing and timer jitter",
    (hitch) => {
      const after = compareInputClock(hitch, false);
      expect(after.inputs).toBeGreaterThanOrEqual(1799);
      expect(after.inputs).toBeLessThanOrEqual(1800);
      expect(after.sentPresses).toBe(after.acceptedPresses);
      const before = compareInputClock(hitch, true);
      if (hitch === 250) expect(before.inputHz).toBeLessThan(28);
      expect(after.pressToSendMs.p95).toBeLessThanOrEqual(
        before.pressToSendMs.p95 + 2,
      );
    },
  );

  it("never buys a step from repeated frame/action sync calls", () => {
    const h = timerHarness();
    let sent = 0;
    const clock = new BattleInputClock(
      () => sent++,
      () => true,
      30,
      h.timers,
    );
    for (let t = 0; t < 1000; t++) {
      clock.sync();
      h.advance(t);
    }
    h.advance(1000);
    expect(sent).toBeGreaterThanOrEqual(29);
    expect(sent).toBeLessThanOrEqual(30);
    h.advance(1001);
    expect(sent).toBe(30);
    clock.stop();
    h.advance(2000);
    expect(sent).toBe(30);
  });

  it("yields after three overdue steps and retains a 250 ms hitch's debt", () => {
    const h = timerHarness();
    const at: number[] = [];
    const clock = new BattleInputClock(
      () => at.push(h.timers.now()),
      () => true,
      30,
      h.timers,
    );
    clock.sync();
    h.stall(250);
    h.advance(250);
    expect(at).toHaveLength(INPUT_CLOCK.perWake);
    h.advance(255);
    expect(at).toHaveLength(7);
    expect(
      Math.max(...at.map((t) => at.filter((v) => v === t).length)),
    ).toBeLessThanOrEqual(3);
    h.advance(1001);
    expect(at).toHaveLength(30);
    clock.stop();
  });

  it("discards a long suspension instead of flooding old steps", () => {
    const h = timerHarness();
    let sent = 0;
    const clock = new BattleInputClock(
      () => sent++,
      () => true,
      30,
      h.timers,
    );
    clock.sync();
    h.stall(5000);
    h.advance(5000);
    expect(sent).toBe(1);
    h.advance(5100);
    expect(sent).toBeLessThanOrEqual(4);
    clock.stop();
  });

  it("revokes an already queued callback across pause and restart", () => {
    const h = timerHarness();
    let ready = true,
      sent = 0;
    const clock = new BattleInputClock(
      () => sent++,
      () => ready,
      30,
      h.timers,
    );
    clock.sync();
    const staleCallback = h.jobs[0].fn;
    ready = false;
    h.advance(1000);
    expect(sent).toBe(0);
    ready = true;
    clock.sync();
    staleCallback(); // from the previous lifecycle: cannot send or schedule
    h.advance(1033);
    expect(sent).toBe(0);
    h.advance(1034);
    expect(sent).toBe(1);
    clock.stop();
  });
});

/**
 * Frames send a step the timer is late with (BattleInputClock.poll): the
 * owner's Moto G Stylus 2025 waited 123-151 ms (p95) from a tap to its send
 * at 60 fps, the timer firing late while frames kept coming (Android timer
 * throttling after touch, likely, not reproduced here). Each step still goes
 * out once, on its deadline or after, never before.
 */
describe("frames send what a late timer owes", () => {
  const period = 1000 / 30;
  function clockWith(harness = timerHarness()) {
    const sentAt: number[] = [];
    const clock = new BattleInputClock(
      () => sentAt.push(harness.timers.now()),
      () => true,
      30,
      harness.timers,
    );
    clock.sync();
    return { clock, sentAt, ...harness };
  }

  it("sends on a frame once the deadline has passed, never before it", () => {
    const h = clockWith();
    // The timer is held back (not run); frames come every 16.7 ms.
    h.stall(16.7);
    h.clock.poll();
    expect(h.sentAt).toEqual([]);
    h.stall(16.7);
    h.clock.poll();
    expect(h.sentAt).toEqual([33.4]);
    // The next deadline is a period on from the first, not from the frame.
    h.stall(16.6);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(1);
    h.stall(16.7);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(2);
    expect(h.sentAt[1]).toBeGreaterThanOrEqual(2 * period);
  });

  it("sends a step once when the timer and a frame land in the same ms", () => {
    const h = clockWith();
    // The timer fires on its deadline, then a frame in that same ms.
    h.advance(Math.ceil(period));
    h.clock.poll();
    expect(h.sentAt).toHaveLength(1);
    // And the other way round: a frame on the deadline, then the timer.
    h.stall(Math.ceil(2 * period) - Math.ceil(period));
    h.clock.poll();
    h.advance(Math.ceil(2 * period));
    expect(h.sentAt).toHaveLength(2);
  });

  it("adds nothing when a frame comes after the timer has caught up", () => {
    const h = clockWith();
    // A 200 ms stall: the timer wakes and sends three, then its next wake
    // the rest (a frame between them may send that rest instead: it's due).
    h.stall(200);
    h.advance(200);
    expect(h.sentAt).toHaveLength(INPUT_CLOCK.perWake);
    h.advance(205);
    const caught = h.sentAt.length;
    expect(caught).toBe(Math.floor(205 / period));
    // Caught up: frames until the next deadline send nothing.
    h.clock.poll();
    h.stall(1);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(caught);
  });

  it("sends a stall's debt at most three a call, timer or frame", () => {
    const h = clockWith();
    h.stall(250);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(INPUT_CLOCK.perWake);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(2 * INPUT_CLOCK.perWake);
    h.clock.poll();
    expect(h.sentAt).toHaveLength(Math.floor(250 / period));
  });

  it("over ten seconds of late timers and 60 fps frames sends exactly 30 a second", () => {
    const h = clockWith();
    // The timer fires 0-120 ms late (a pattern, not random), frames every
    // 16.7 ms: every step goes out once, none early, none twice.
    let frameAt = 0;
    for (let i = 0; i < 600; i++) {
      frameAt += 1000 / 60;
      // Timers run only some frames (the late ones held back).
      if (i % 7 === 0) h.advance(frameAt);
      else h.stall(frameAt - h.timers.now());
      h.clock.poll();
    }
    const sent = h.sentAt.length;
    expect(sent).toBeGreaterThanOrEqual(Math.floor(10_000 / period) - 1);
    expect(sent).toBeLessThanOrEqual(Math.floor(10_000 / period));
    // Never before its deadline: the n-th send at or after n periods.
    h.sentAt.forEach((at, n) =>
      expect(at).toBeGreaterThanOrEqual((n + 1) * period - 1e-6),
    );
    // And within a frame of it: no step waited for the timer.
    h.sentAt.forEach((at, n) =>
      expect(at - (n + 1) * period).toBeLessThan(1000 / 60 + 1e-6),
    );
  });
});
