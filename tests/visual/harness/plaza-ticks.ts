import type { PlazaWorld } from "../../../apps/server/src/plaza";
import { PLAZA } from "../../../packages/shared/src/plaza";

type PlazaEvents = ReturnType<PlazaWorld["step"]>;

/** How far back a late tick is caught up (ms); past that, one step. */
export const PLAZA_CATCH_UP_MS = 10_000;

/**
 * The harness's server clock: step `world` to `now` (ms) in the server's own
 * ticks, through all the time since the last call.
 *
 * The game server runs in its own process and ticks every 50 ms whatever a
 * browser is doing. The harness's server shares the page's thread, so a page
 * drawing a frame every second or two (CI's software renderer, or a CPU
 * throttle) holds its ticks back too. PlazaWorld.step moves players through
 * at most a second in one step (a busy server's limit), so one tick 2 s late
 * dropped a second of a walk the browser had already shown, and the browser
 * was pulled back after the server's copy: the dock walk ended on the bank,
 * or swung back off the dock's end (#941, 5 Dec). Calling step once per
 * missed tick plays that time as the real server would have.
 *
 * Past PLAZA_CATCH_UP_MS (a clock a test moved on), one step, as before.
 *
 * `beforeTick` runs before each tick, the caught-up ones too, with its time:
 * what a test holds still (holdBite) must stay held all through a gap.
 */
export function plazaTicker(
  world: PlazaWorld,
  fire: (e: PlazaEvents[number]) => void,
  beforeTick: (at: number) => void = () => {},
) {
  const step = (at: number) => {
    beforeTick(at);
    for (const e of world.step(1 / PLAZA.tick, at)) fire(e);
  };
  const tick = 1000 / PLAZA.tick;
  let steppedTo: number | null = null;
  return (now: number) => {
    if (steppedTo !== null && now - steppedTo <= PLAZA_CATCH_UP_MS)
      for (let at = steppedTo + tick; at < now; at += tick) step(at);
    step(now);
    steppedTo = now;
  };
}

/**
 * A fish that has bitten `key`'s line, not yet hooked, bites as if at `at`
 * (ms): called before every tick, it never swims off. Held only once for a
 * whole gap, a fish that bit early in it was gone by its end, before the page
 * had drawn a frame ("idle" for "bite" on CI, 27 Dec).
 */
export function holdBite(world: PlazaWorld, key: string, at: number) {
  const line = (
    world as unknown as {
      visitors: Map<
        string,
        { line: { bitAt: number | null; hookedAt: number | null } | null }
      >;
    }
  ).visitors.get(key)?.line;
  if (line && line.bitAt !== null && line.hookedAt === null) line.bitAt = at;
}

/** The server's tick (ms). */
const TICK_MS = 1000 / PLAZA.tick;
/** A tick this late (ms, two ticks) has been starved: a frame runs it. */
export const PLAZA_STARVED_MS = 2 * TICK_MS;

/** What plazaClock runs on (the page's timers, frames and clock). */
export interface PlazaClockHost {
  every(ms: number, run: () => void): void;
  eachFrame(run: () => void): void;
  now(): number;
}
const pageHost: PlazaClockHost = {
  every: (ms, run) => void setInterval(run, ms),
  eachFrame(run) {
    const frame = () => {
      run();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  },
  now: () => Date.now(),
};

/**
 * Runs the harness's server: `tick(now, snapshot)` every server tick, with
 * `snapshot` true on every second one (the server sends its view ten times
 * a second).
 *
 * The ticks come from a timer, and a page whose frames fill its thread
 * starves its timers: Chromium runs the next frame first. At 3440x1440 with
 * the CPU slowed 12x the Plaza still drew a frame every 1.4 s, but 27 s
 * passed before the timer ran once, so a test's teleport reached the
 * browser 27 s late (15 s was allowed: the issue #1458, 19 Dec, a slow CI
 * runner). The game server is its own process and is never held up so. So
 * each frame looks at the clock too: with a tick PLAZA_STARVED_MS late, the
 * frame runs it (plazaTicker plays the missed time) and sends a snapshot.
 * While the timer keeps time, the frames leave it alone.
 */
export function plazaClock(
  tick: (now: number, snapshot: boolean) => void,
  host: PlazaClockHost = pageHost,
) {
  let ticks = 0,
    tickedAt = host.now();
  const run = (now: number, snapshot: boolean) => {
    tickedAt = now;
    tick(now, snapshot);
  };
  host.every(TICK_MS, () => run(host.now(), ++ticks % 2 === 0));
  host.eachFrame(() => {
    const now = host.now();
    if (now - tickedAt >= PLAZA_STARVED_MS) run(now, true);
  });
}
