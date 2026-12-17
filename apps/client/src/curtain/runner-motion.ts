import { reducedMotion } from "./reduced-motion";
import {
  advanceRunner,
  runnerEta,
  runnerPose,
  runnerResting,
  standingAt,
  type RunnerGait,
  type RunnerScale,
} from "./startup-runner-gait";

/**
 * Moves the runner on the startup bar, frame by frame, while it has
 * somewhere to go (startup-runner-gait.ts says how). Each frame writes one
 * value on the bar, `--startup-shown` (how far the fill and the runner have
 * got, server-connection.css draws both from it), and the pose on the
 * runner (`--gait-step`, `--gait-lift`, `--gait-lean`). At rest it stops
 * asking for frames until the bar moves on.
 *
 * Reduce motion: the bar and the runner go straight to the value, legs
 * still. Low graphics' lighter menus (`data-ui-effects="light"`, which also
 * stop the runner's breathing, ui/light-effects.css): it glides, legs still.
 */
type Bar = {
  meter: HTMLElement;
  runner: HTMLElement;
  /** The runner's leg, as a share of its height (startup-runner.ts runnerLeg). */
  leg: number;
  /** Told where the bar is drawn to, each time it moves (its percentage). */
  shown?: (at: number) => void;
};
let bar: Bar | undefined;
let target = 0;
let gait: RunnerGait = standingAt(0);
let frame = 0;
let last = 0;

/** A new bar (a new curtain): the runner starts standing at its start. */
export function runnerBar(
  meter: HTMLElement,
  runner: HTMLElement,
  leg: number,
  shown?: (at: number) => void,
) {
  cancelAnimationFrame(frame);
  frame = 0;
  bar = { meter, runner, leg, shown };
  target = 0;
  gait = standingAt(0);
  draw();
}

/** The runner's drawing changed (another fighter or skin): its leg with it. */
export function runnerLegIs(leg: number) {
  if (bar) bar.leg = leg;
}

/** The bar's value is now `progress` (0 to 1): the runner makes its way there. */
export function runnerTo(progress: number) {
  target = Math.min(1, Math.max(0, progress));
  if (!bar) return;
  if (reducedMotion()) {
    gait = standingAt(target);
    return draw();
  }
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

/** Where the runner is, in bar widths: how far the bar is drawn. */
export const runnerShown = () => gait.at;

/**
 * About how long until the runner reaches the bar's value, in ms, at most
 * RUNNER_ARRIVAL_CAP_MS: the curtain waits for it before it fades, so it
 * never lifts with the runner halfway along (releaseStartupCurtain).
 */
export function runnerArrivesInMs() {
  if (!bar || reducedMotion()) return 0;
  const scale = sizes(bar);
  return Math.min(RUNNER_ARRIVAL_CAP_MS, 1000 * runnerEta(gait, target, scale));
}
const RUNNER_ARRIVAL_CAP_MS = 1500;

function sizes(on: Bar): RunnerScale {
  // Read live: the runner's height follows the screen's (vh).
  return {
    bar: on.meter.clientWidth,
    leg: on.leg * on.runner.offsetHeight,
  };
}

function tick(now: number) {
  frame = 0;
  if (!bar || !bar.meter.isConnected) return;
  const dt = (now - last) / 1000;
  last = now;
  const scale = sizes(bar);
  const legs = document.documentElement.dataset.uiEffects !== "light";
  gait = advanceRunner(gait, target, dt, scale, legs);
  draw();
  if (!runnerResting(gait)) frame = requestAnimationFrame(tick);
}

function draw() {
  if (!bar) return;
  const pose = runnerPose(gait);
  bar.meter.style.setProperty("--startup-shown", gait.at.toFixed(4));
  bar.shown?.(gait.at);
  bar.runner.classList.toggle("is-running", gait.speed > 0);
  const style = bar.runner.style;
  style.setProperty("--gait-step", pose.step.toFixed(3));
  style.setProperty("--gait-lift", pose.lift.toFixed(3));
  style.setProperty("--gait-lean", pose.lean.toFixed(3));
}
