import { reducedMotion } from "../reduced-motion";
import {
  advanceRunner,
  runnerPose,
  runnerResting,
  standingAt,
  type RunnerGait,
  type RunnerScale,
} from "./runner-gait";

/**
 * Moves the runner on the startup bar, frame by frame, while it has
 * somewhere to go (runner-gait.ts says how). Each frame writes one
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
/** The bar goes on all the while, however slowly: the runner goes with it. */
let creeps = false;
let gait: RunnerGait = standingAt(0);
let frame = 0;
let last = 0;
/** Whether the new bar's runner has been put where the bar starts. */
let placed = false;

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
  finishBy = 0;
  placed = false;
  gait = standingAt(0);
  draw();
}

/** The runner's drawing changed (another fighter or skin): its leg with it. */
export function runnerLegIs(leg: number) {
  if (bar) bar.leg = leg;
}

/** The bar's value is now `progress` (0 to 1): the runner makes its way there,
 *  `slowly`: with every bit of it, where it else stands until a step's worth. */
export function runnerTo(progress: number, slowly = false) {
  creeps = slowly;
  target = Math.min(1, Math.max(0, progress));
  if (!bar) return;
  // A new bar starts where its value is, as it always did: the runner
  // walks from there, never in from beyond the bar's start.
  if (!placed || reducedMotion()) {
    placed = true;
    gait = standingAt(target);
    return draw();
  }
  if (!frame) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

/** Where the runner is, in bar widths: how far the bar is drawn. */
export const runnerShown = () => gait.at;

/**
 * The curtain lifts in `ms` (releaseStartupCurtain): the runner reaches the
 * bar's value by then, dashing if it must, so the game never waits for it.
 */
export function runnerFinish(ms: number) {
  finishBy = performance.now() + ms;
}
/** When the runner must be there (a lifting curtain), or 0. */
let finishBy = 0;

/**
 * The curtain of this bar fades now: its runner is at the bar's value, drawn
 * there at once. The fade is on a timer and never waits; the runner moves on
 * frames, and a page too busy to draw one in the beat (the Lobby being
 * built) would fade the curtain with the runner short of the end (the issue
 * #1539). Its legs settle on the frames that follow.
 */
export function runnerArrive(meter: HTMLElement) {
  if (bar?.meter !== meter || gait.at === target) return;
  gait = { ...gait, at: target, speed: 0 };
  draw();
  if (!frame && !runnerResting(gait)) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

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
  // The first frame only starts the clock: its time can be earlier than the
  // call that asked for it, and a step of no time must not read as at rest
  // (the runner then stood still short of the end until the curtain went).
  const dt = last ? Math.max(0, (now - last) / 1000) : 0;
  last = now;
  const scale = sizes(bar);
  const legs = document.documentElement.dataset.uiEffects !== "light";
  const within = finishBy ? Math.max(0, (finishBy - now) / 1000) : undefined;
  gait = advanceRunner(gait, target, dt, scale, legs, within, creeps);
  draw();
  const behind = creeps && (target - gait.at) * scale.bar > 0.05;
  if (dt === 0 || behind || !runnerResting(gait))
    frame = requestAnimationFrame(tick);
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
