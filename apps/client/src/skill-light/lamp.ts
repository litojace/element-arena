import { fadeInOut, smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import type { Pt } from "../ultimate-fx/solids";
import type { LightStrength } from "./strength";
import type { LightTones } from "./tones";

/**
 * What light does in a fight: it falls on the floor, shows as a rim behind
 * what gives it, and touches fighters beside it; on ice it is only caught, as
 * a glint. All of it is under or behind the drawing, never a fog over it.
 */
export interface Lamp {
  fx: Fx;
  tones: LightTones;
  strength: LightStrength;
}
/** Under a floor's lines and warnings (0.28), over what lies on it (-4). */
const TINT_DEPTH = 0.24;
/** How much of a pool is its own colour laid on: what shows on a light floor,
 * where added light only turns white. */
const TINT = 0.5;

/** Light on the floor round `at`, `r` across its half. */
export function pool(
  { fx, tones, strength }: Lamp,
  at: Pt,
  r: number,
  light: number,
) {
  const wide = r * strength.reach,
    alpha = light * strength.pool;
  fx.soft(at.x, at.y, wide * 0.85, tones.tint, TINT * alpha, 0.78, TINT_DEPTH);
  fx.glow(at.x, at.y, wide * 0.85, tones.light, 0.6 * alpha, true);
}

/** A pool shows to about half its size, so a lane's lie this share of it apart:
 * nearer than that they run together, one even band. */
const LANE_STEP = 0.5;
const LANE_POOLS = 8;
/** Light on the floor along a line. */
export function lane(lamp: Lamp, from: Pt, to: Pt, r: number, light: number) {
  const long = Math.hypot(to.x - from.x, to.y - from.y),
    n = Math.max(
      2,
      Math.min(LANE_POOLS, Math.round(long / (r * LANE_STEP)) + 1),
    );
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    pool(
      lamp,
      { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k },
      r,
      light * 0.5,
    );
  }
}

/** Behind the thing at `at`, which stands or flies over the floor at `floorY`. */
export function rim(
  { fx, tones, strength }: Lamp,
  at: Pt,
  floorY: number,
  r: number,
  light: number,
  stretchY = 1,
) {
  if (!fx.lavish) return;
  fx.lightsStandingAt(floorY - WORLD_ART.fighterFeet * 2, () =>
    fx.glow(
      at.x,
      at.y,
      r,
      tones.light,
      0.5 * light * strength.rim,
      false,
      stretchY,
    ),
  );
}

/** How big the light on a body is, and how far from its middle it sits (px). */
const TOUCH = { r: 24, out: 13 };
/** Fighters within `reach` of a light catch it on the side turned to it. */
export function touchBodies(
  { fx, tones, strength }: Lamp,
  from: Pt,
  reach: number,
  light: number,
) {
  if (!fx.lavish || !strength.bodies) return;
  for (const at of fx.fighters()) {
    const dx = from.x - at.x,
      dy = from.y - at.y,
      away = Math.hypot(dx, dy),
      near = (1 - smoothstep(0.25, 1, away / reach)) * light * strength.bodies;
    if (near <= 0.02) continue;
    // From right under them it lights their feet.
    const side = away > 1 ? { x: dx / away, y: dy / away } : { x: 0, y: 1 };
    fx.lightsStandingAt(at.y + 1, () =>
      fx.glow(
        at.x + side.x * TOUCH.out,
        at.y + side.y * TOUCH.out,
        TOUCH.r,
        tones.light,
        0.45 * near,
      ),
    );
  }
}

/** A glint on ice, `k` 0 to 1 of its life: a four-pointed star of light.
 * `left` is how much of what it is caught on is still there. */
export function glint(
  { fx, tones, strength }: Lamp,
  at: Pt,
  size: number,
  k: number,
  left = 1,
) {
  const shown = fadeInOut(k, 0.35, 0.5) * strength.glint * left;
  if (shown <= 0.02) return;
  const long = size * (0.55 + 0.45 * shown),
    waist = long * 0.13,
    star = (share: number) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4,
          d = i % 2 ? waist : long * (i % 4 ? 1 : 0.72);
        return {
          x: at.x + Math.cos(a) * d * share,
          y: at.y + Math.sin(a) * d * share,
        };
      });
  fx.glow(at.x, at.y, size * 1.5, tones.light, 0.45 * shown);
  fx.solid.fillStyle(tones.tint, 0.7 * shown).fillPoints(star(1.25), true);
  fx.solid.fillStyle(tones.core, shown).fillPoints(star(1), true);
}
