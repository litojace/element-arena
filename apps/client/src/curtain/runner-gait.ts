/**
 * How the runner on the startup bar moves (owner, 17 Dec: its legs should
 * match how fast it goes). One model gives both where it stands and how its
 * legs swing, so the two can never disagree:
 *
 * - It glides toward the bar's value at a run (`runnerTopSpeed`), speeding
 *   up and slowing down over RUNNER_GAIT.ease seconds, and arrives without
 *   overshooting. It is never more than RUNNER_GAIT.behind seconds behind
 *   the bar (the game never waits for it): far behind, it dashes, its
 *   strides growing longer rather than its steps faster. The bar's fill is
 *   drawn from the same value (server-connection.css), so the runner never
 *   runs ahead of the fill or behind it.
 * - Its legs move with the distance covered: one step for each stride, and a
 *   stride is a few of its own leg lengths (from the drawing,
 *   startup-runner.ts runnerLeg). A slow glide is a slow walk, a fast one a
 *   run, never more than RUNNER_GAIT.cadence steps a second; standing still,
 *   the legs stop.
 * - While the bar only creeps (a server waking up), it stands and breathes,
 *   then takes a step once the bar has gained RUNNER_GAIT.stepAt of a stride,
 *   rather than running on the spot. The end of the bar it always reaches.
 * - The swing grows and settles with the speed over RUNNER_GAIT.settle
 *   seconds, so the run fades in and out and never snaps.
 *
 * Positions are in bar widths (0 to 1), like the bar's own value; speeds and
 * strides are worked out in pixels from the sizes on screen (`RunnerScale`),
 * so every screen size runs the same way.
 */
export const RUNNER_GAIT = {
  /** A running step, in the runner's leg lengths (a chibi's short legs cover more than their sweep in flight). */
  stride: 2,
  /** The fastest the legs go, in steps a second (the battle rig's walk, animation/rig.ts: five strides a second). */
  cadence: 10,
  /** Seconds to reach full speed from standing, and to stop from it. */
  ease: 0.3,
  /** The most seconds it may be behind the bar's value (then it dashes). */
  behind: 1,
  /** Standing, it sets off once the bar is this share of a running stride ahead. */
  stepAt: 0.5,
  /** Seconds the swing takes to follow the speed (about two-thirds of the way). */
  settle: 0.12,
  /** A bar that goes on slowly: seconds the runner is behind it, and its legs' swing. */
  creep: { behind: 0.25, swing: 0.3 },
  /** The shortest step, as a share of a running one (a walk takes short steps). */
  shortStep: 0.35,
  /** A long frame (the page busy loading) counts as this many seconds at most. */
  longestFrame: 0.1,
} as const;

/** Sizes on screen, in pixels: the bar's width and the runner's leg. */
export type RunnerScale = { bar: number; leg: number };

export type RunnerGait = {
  /** Where the runner stands, in bar widths. */
  at: number;
  /** Its speed, in pixels a second. */
  speed: number;
  /** Steps taken so far (each whole number is the legs passing each other). */
  steps: number;
  /** How far the legs swing, 0 (standing) to 1 (a full run). */
  swing: number;
};

export const standingAt = (at: number): RunnerGait => ({
  at,
  speed: 0,
  steps: 0,
  swing: 0,
});

const runningStride = (scale: RunnerScale) => RUNNER_GAIT.stride * scale.leg;

/** The fastest the runner glides, in pixels a second: a full stride at full cadence. */
export const runnerTopSpeed = (scale: RunnerScale) =>
  runningStride(scale) * RUNNER_GAIT.cadence;

/** How far one step carries it at this swing, in pixels: short when walking. */
export const stepLength = (scale: RunnerScale, swing: number) =>
  runningStride(scale) *
  (RUNNER_GAIT.shortStep + (1 - RUNNER_GAIT.shortStep) * swing);

/**
 * One frame: `target` is the bar's value (0 to 1), `dt` the frame's seconds.
 * `legs`: false where the gait is off (Low graphics) — it still glides, its
 * legs still. `within`: the seconds it has to get there at most (the
 * curtain lifting: it arrives by then). `creeps`: the bar goes on slowly all
 * the while, and so does it, in short steps. Never past the target; a target
 * behind it (a new bar) is taken at once.
 */
export function advanceRunner(
  gait: RunnerGait,
  target: number,
  dt: number,
  scale: RunnerScale,
  legs = true,
  within: number = RUNNER_GAIT.behind,
  creeps = false,
): RunnerGait {
  const t = Math.min(Math.max(dt, 0), RUNNER_GAIT.longestFrame);
  // Not on screen (no size yet, or hidden): it is simply there.
  if (!(scale.bar > 0 && scale.leg > 0))
    return { ...gait, at: target, speed: 0, swing: 0 };
  if (target <= gait.at)
    return {
      ...gait,
      at: Math.min(gait.at, target),
      speed: 0,
      swing: settle(gait.swing, 0, t),
    };
  const ahead = (target - gait.at) * scale.bar;
  // Standing: the bar must be part of a stride ahead before a step starts
  // (the end of the bar is always run to).
  if (
    gait.speed === 0 &&
    target < 1 &&
    ahead < RUNNER_GAIT.stepAt * runningStride(scale)
  ) {
    if (creeps) return creep(gait, ahead, t, scale, legs);
    return { ...gait, swing: settle(gait.swing, 0, t) };
  }
  const top = runnerTopSpeed(scale);
  // A run, or a dash where a run would leave it more than `within` behind.
  const left = Math.max(within, t, 0.02);
  const fast = Math.max(top, ahead / left);
  // It gets up to speed in RUNNER_GAIT.ease, or quicker when time is short.
  const brake = fast / Math.min(RUNNER_GAIT.ease, left / 2);
  // The speed it heads for: that, or less in time to stop on the target.
  // Its legs swing toward that speed ahead of its body.
  const wanted = Math.min(fast, Math.sqrt(2 * brake * ahead));
  const swing = settle(gait.swing, legs ? Math.min(1, wanted / top) : 0, t);
  const speed = Math.min(gait.speed + brake * t, wanted);
  const reach = speed * t;
  const arrived = reach >= ahead - 0.25;
  const moved = arrived ? ahead : reach;
  return {
    at: arrived ? target : gait.at + moved / scale.bar,
    speed: arrived ? 0 : speed,
    steps: gait.steps + (legs ? moved / runnerStride(scale, swing, speed) : 0),
    swing,
  };
}

/** One frame behind a bar that goes on slowly, `ahead` pixels from it. */
function creep(
  gait: RunnerGait,
  ahead: number,
  dt: number,
  scale: RunnerScale,
  legs: boolean,
): RunnerGait {
  const { behind, swing: walk } = RUNNER_GAIT.creep,
    swing = settle(gait.swing, legs ? walk : 0, dt),
    moved = ahead * (1 - Math.exp(-dt / behind));
  return {
    at: gait.at + moved / scale.bar,
    speed: 0,
    steps: gait.steps + (legs ? moved / stepLength(scale, swing) : 0),
    swing,
  };
}

/**
 * How far one step carries it, in pixels: its swing's step length, or longer
 * where that would take more than RUNNER_GAIT.cadence steps a second (a
 * dash's long strides).
 */
export const runnerStride = (
  scale: RunnerScale,
  swing: number,
  speed: number,
) => Math.max(stepLength(scale, swing), speed / RUNNER_GAIT.cadence);

function settle(from: number, to: number, dt: number) {
  const next = to + (from - to) * Math.exp(-dt / RUNNER_GAIT.settle);
  return Math.abs(next - to) < 0.002 ? to : next;
}

/**
 * The pose the gait gives, each -1 to 1 (server-connection.css turns them
 * into angles): `step` swings the legs and arms (a half sine per step, so
 * the legs pass each other on whole steps), `lift` raises the body once a
 * step, `lean` tips it forward. All scale with the swing, so all settle
 * together.
 */
export function runnerPose(gait: RunnerGait) {
  const wave = Math.sin(Math.PI * gait.steps);
  return {
    step: wave * gait.swing,
    lift: Math.abs(wave) * gait.swing,
    lean: gait.swing,
  };
}

/**
 * Whether the runner is at rest: still, its legs settled. It stays so until
 * the bar moves on (a new target).
 */
export const runnerResting = (gait: RunnerGait) =>
  gait.speed === 0 && gait.swing === 0;
