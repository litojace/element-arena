import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  RUNNER_GAIT,
  advanceRunner,
  runnerPose,
  runnerResting,
  runnerStride,
  runnerTopSpeed,
  standingAt,
  stepLength,
  type RunnerGait,
  type RunnerScale,
} from "../../apps/client/src/curtain/runner-gait";
import { runnerLeg, runnerMarkup } from "../../apps/client/src/startup-runner";

// The runner on the startup bar at 667×375 (measured on main, 17 Dec): a
// 426 px bar, a 120 px runner, its leg 8.5% of its height.
const PHONE: RunnerScale = { bar: 426, leg: 120 * runnerLeg("voltkit") };
const FRAME = 1 / 60;

/** Runs the gait at 60 fps against a bar whose value is `target(t)`. */
function run(
  target: (t: number) => number,
  seconds: number,
  scale = PHONE,
  start: RunnerGait = standingAt(0),
  legs = true,
) {
  const frames: { t: number; target: number; gait: RunnerGait }[] = [];
  let gait = start;
  for (let t = FRAME; t <= seconds + 1e-9; t += FRAME) {
    gait = advanceRunner(gait, target(t), FRAME, scale, legs);
    frames.push({ t, target: target(t), gait });
  }
  return frames;
}

describe("the startup runner's gait (curtain/runner-gait.ts)", () => {
  // On main the legs stepped five times a second whatever the bar did: on
  // the spot while a waking server crept the bar 2 px a second, and racing
  // past at 880 px a second when a startup step jumped it (17 Dec).
  it("steps with the distance it covers: a step for each step's length", () => {
    const frames = run(() => 0.84, 4);
    let prev = standingAt(0);
    for (const { gait } of frames) {
      const moved = (gait.at - prev.at) * PHONE.bar;
      const stepped = gait.steps - prev.steps;
      expect(
        stepped * runnerStride(PHONE, gait.swing, gait.speed || prev.speed),
      ).toBeCloseTo(moved, 6);
      prev = gait;
    }
    expect(frames.at(-1)!.gait.at).toBe(0.84);
  });

  it("runs at most its cadence, and at a run's speed unless it falls a second behind", () => {
    const top = runnerTopSpeed(PHONE);
    // A slow climb: a run's speed is enough.
    let prev = standingAt(0);
    for (const { gait } of run((t) => Math.min(0.9, t * 0.3), 4)) {
      expect(gait.speed).toBeLessThanOrEqual(top + 1e-9);
      expect((gait.steps - prev.steps) / FRAME).toBeLessThanOrEqual(
        RUNNER_GAIT.cadence + 1e-6,
      );
      prev = gait;
    }
    // A jump across most of the bar: it dashes, its steps no faster.
    const frames = run((t) => (t < 0.3 ? 0.3 : t < 0.6 ? 0.72 : 0.88), 5);
    prev = standingAt(0);
    for (const { gait } of frames) {
      expect((gait.steps - prev.steps) / FRAME).toBeLessThanOrEqual(
        RUNNER_GAIT.cadence + 1e-6,
      );
      prev = gait;
    }
    expect(Math.max(...frames.map((f) => f.gait.speed))).toBeGreaterThan(top);
    expect(Math.max(...frames.map((f) => f.gait.swing))).toBeGreaterThan(0.9);
    // Never far behind: it reaches 0.88 about a second after the bar does.
    const there = frames.find((f) => f.gait.at === 0.88)!.t;
    expect(there).toBeLessThan(
      0.6 + RUNNER_GAIT.behind + RUNNER_GAIT.ease + 0.2,
    );
  });

  it("never passes the bar's value, and stops on it", () => {
    const frames = run((t) => Math.min(0.96, 0.2 + t * 0.5), 6);
    for (const { gait, target } of frames)
      expect(gait.at).toBeLessThanOrEqual(target + 1e-12);
    expect(frames.at(-1)!.gait.at).toBe(0.96);
    expect(frames.at(-1)!.gait.speed).toBe(0);
  });

  it("stands while a waking server creeps the bar, then takes a real step", () => {
    // A server waking up: 0.04 + 0.26 of the bar over a minute (held curtain).
    const creep = (t: number) => 0.04 + 0.26 * (t / 60);
    const frames = run(creep, 20, PHONE, standingAt(0.04));
    const standing = frames.filter((f) => f.gait.speed === 0).length;
    expect(standing / frames.length).toBeGreaterThan(0.7);
    // Its legs move only while it moves: never on the spot.
    let prev = frames[0].gait;
    for (const { gait } of frames.slice(1)) {
      if (gait.steps !== prev.steps) expect(gait.at).toBeGreaterThan(prev.at);
      prev = gait;
    }
    // And when it goes, it takes most of a step, not a twitch.
    const steps = frames.at(-1)!.gait.steps;
    const moves = frames.filter(
      (f, i) => i > 0 && f.gait.speed > 0 && frames[i - 1].gait.speed === 0,
    ).length;
    expect(moves).toBeGreaterThan(0);
    expect(steps / moves).toBeGreaterThan(0.5);
  });

  it("always runs to the end of the bar", () => {
    const frames = run(() => 1, 1, PHONE, standingAt(0.995));
    expect(frames.at(-1)!.gait.at).toBe(1);
  });

  // Effects fade, never blink (CLAUDE.md): the run grows and settles.
  it("fades its swing in and out, with no jump between frames", () => {
    const frames = run(() => 0.5, 3);
    let prev = standingAt(0);
    for (const { gait } of frames) {
      // The swing eases (about 13% of the way a frame) …
      expect(Math.abs(gait.swing - prev.swing)).toBeLessThan(0.15);
      // … and the pose moves only as far as the steps and the swing did.
      const a = runnerPose(prev);
      const b = runnerPose(gait);
      const most =
        Math.PI * (gait.steps - prev.steps) * Math.max(gait.swing, prev.swing) +
        Math.abs(gait.swing - prev.swing) +
        1e-9;
      expect(Math.abs(b.step - a.step)).toBeLessThanOrEqual(most);
      expect(Math.abs(b.lift - a.lift)).toBeLessThanOrEqual(most);
      prev = gait;
    }
    const end = frames.at(-1)!.gait;
    expect(end.swing).toBe(0);
    expect(runnerPose(end)).toEqual({ step: 0, lift: 0, lean: 0 });
    expect(runnerResting(end)).toBe(true);
  });

  it("counts a long frame as a short one, so it never leaps", () => {
    const gait = advanceRunner(
      { at: 0.1, speed: runnerTopSpeed(PHONE), steps: 0, swing: 1 },
      0.9,
      1.2,
      PHONE,
    );
    // At most a dash's speed (a second behind) for a tenth of a second.
    const dash = Math.max(
      runnerTopSpeed(PHONE),
      (0.8 * PHONE.bar) / RUNNER_GAIT.behind,
    );
    expect((gait.at - 0.1) * PHONE.bar).toBeLessThanOrEqual(
      dash * RUNNER_GAIT.longestFrame + 1e-6,
    );
  });

  it("glides with its legs still when the gait is off (Low graphics)", () => {
    const frames = run(() => 0.6, 4, PHONE, standingAt(0), false);
    expect(frames.at(-1)!.gait.at).toBe(0.6);
    for (const { gait } of frames) {
      expect(gait.steps).toBe(0);
      expect(gait.swing).toBe(0);
    }
  });

  it("is simply there while it has no size on screen (hidden, not laid out)", () => {
    for (const scale of [
      { bar: 426, leg: 0 },
      { bar: 0, leg: 10 },
    ]) {
      const gait = advanceRunner(standingAt(0), 0.5, FRAME, scale);
      expect(gait).toEqual({ at: 0.5, speed: 0, steps: 0, swing: 0 });
    }
  });

  // The curtain lifts on time (releaseStartupCurtain): the runner is at the
  // end of the bar by then, from wherever it was.
  it("reaches the end by the time it is given, from anywhere on the bar", () => {
    for (const from of [0.05, 0.4, 0.9]) {
      let gait = standingAt(from);
      for (let t = FRAME; t <= 0.35 + 1e-9; t += FRAME)
        gait = advanceRunner(
          gait,
          1,
          FRAME,
          PHONE,
          true,
          Math.max(0, 0.35 - t),
        );
      // Within a pixel by then, and there on the next frame.
      expect((1 - gait.at) * PHONE.bar).toBeLessThan(1);
      expect(advanceRunner(gait, 1, FRAME, PHONE, true, 0).at).toBe(1);
    }
  });

  it("takes a value behind it (a new bar) at once", () => {
    const gait = advanceRunner(standingAt(0.7), 0.1, FRAME, PHONE);
    expect(gait.at).toBe(0.1);
    expect(gait.speed).toBe(0);
  });

  it("is the same run at every screen size, in its own heights", () => {
    const desk: RunnerScale = { bar: 516, leg: 140 * runnerLeg("voltkit") };
    expect(runnerTopSpeed(desk) / 140).toBeCloseTo(
      runnerTopSpeed(PHONE) / 120,
      9,
    );
  });
});

describe("the startup runner's drawing (startup-runner.ts)", () => {
  // Owner, 17 Dec: its shadow looks good and stays.
  it("keeps the drawing's floor shadow, and legs to swing", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
      expect(runnerMarkup(id)).toContain("fighter-shadow");
      expect(runnerMarkup(id)).toContain('class="fighter-legL"');
    }
  });

  it("measures each champion's leg from its drawing, hip to paw", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
      const leg = runnerLeg(id);
      // About a twelfth of the runner's height: a chibi's short legs.
      expect(leg).toBeGreaterThan(0.06);
      expect(leg).toBeLessThan(0.12);
    }
  });
});
