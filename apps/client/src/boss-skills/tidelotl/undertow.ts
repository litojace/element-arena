// Undertow: a true whirlpool. Its ridges wind in and darken to the eye, foam
// is dragged across the lagoon to it, and it closes over when it stops.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clamp, hash, mix, smooth, TAU } from "../kit/motion";
import { type Stage, UNDER_PIECES } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { FOAM, foamRing, streaks } from "./water";

/** How wide it is painted, and how far past the circle that hits it winds. */
const PAINTED = 146,
  WINDS = { full: 2.45, low: 1.65 };
/**
 * Low's small picture lies under the boss: arms of foam wind in to it from
 * further out, drawn as lines, which cost next to nothing.
 */
const ARMS = { count: 4, from: 2.4, to: 1.3, wind: 1.7, steps: 9 };
/** How fast it turns (radians a second), the way its ridges wind in. */
const SPIN = 3.1;
/** Foam is seen running in from this far (px). */
const PULLS = 330;

/** Arms of foam round it, thicker as they near, that turn as it turns. */
function foamArms(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  strength: number,
) {
  const g = stage.fx.floorSolid;
  for (let arm = 0; arm < ARMS.count; arm++) {
    const start = (arm / ARMS.count) * TAU - stage.sway * SPIN,
      at = (u: number) => {
        const far = radius * mix(ARMS.from, ARMS.to, u),
          turn = start - ARMS.wind * u;
        return [x + Math.cos(turn) * far, y + Math.sin(turn) * far] as const;
      };
    for (let i = 0; i < ARMS.steps; i++) {
      const u = i / ARMS.steps;
      g.lineStyle(mix(2.5, 7, u), FOAM, strength * mix(0.6, 1, u))
        .beginPath()
        .moveTo(...at(u))
        .lineTo(...at(u + 1 / ARMS.steps))
        .strokePath();
    }
  }
}
/** `strength`: 0 still water, 1 the whirlpool in full. */
function whirlpool(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  strength: number,
) {
  const reach =
    radius * (stage.low ? WINDS.low : WINDS.full) * mix(0.55, 1, strength);
  stage.put("whirl-0", x, y, 0, {
    scale: reach / PAINTED,
    turn: -stage.sway * SPIN,
    alpha: strength,
    depth: UNDER_PIECES,
    clear: true,
  });
  if (stage.low) foamArms(stage, x, y, radius, strength);
  // What it drags in: strokes of foam that bend round it, faster as they near.
  streaks(stage, stage.low ? 7 : 17, 0.95 * strength, (i, life, round) => {
    const s = i * 7 + round * 3,
      from = mix(radius * 2, PULLS, hash(s)),
      far = mix(from, radius * 1.5, life ** 1.4),
      a = hash(s + 1) * TAU - life * 1.5 - (90 / far) * life;
    const long = mix(50, 105, hash(s + 2)) * mix(1, 0.7, life);
    return {
      x: x + Math.cos(a) * far,
      y: y + Math.sin(a) * far,
      // Along its way: round, and in.
      way: a - Math.PI / 2 - 0.25,
      long,
      // As round as the turn it is on.
      bend: (long * long) / (8 * far),
    };
  });
}
export function undertowWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.2,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  whirlpool(stage, w.x, w.y, w.radius, 0.7 * smooth(u));
}
export function undertowNow(stage: Stage): Thing[] {
  const pool = stage.state.raid!.undertow;
  return pool && pool.until > stage.time
    ? [{ key: `whirl-${pool.until}`, kind: "whirl", ...pool }]
    : [];
}
export function drawUndertow(stage: Stage, now: readonly Thing[]) {
  for (const w of now)
    if (w.kind === "whirl") whirlpool(stage, w.x, w.y, w.radius, 1);
}
/** It lets go: the spiral slows and the water closes over it. */
export function drawStill(stage: Stage, g: Gone) {
  const u = clamp(g.age / 0.7);
  whirlpool(stage, g.x, g.y, g.radius * mix(1, 0.8, u), (1 - smooth(u)) * 0.9);
  foamRing(
    stage,
    g.x,
    g.y,
    g.radius * mix(0.5, 1.25, u),
    8,
    0.9 * (1 - u),
    u,
    g.seed,
  );
}
