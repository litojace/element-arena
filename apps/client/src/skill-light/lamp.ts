import type Phaser from "phaser";
import { fadeInOut } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import type { Pt } from "../ultimate-fx/solids";
import { lightsOn } from "./asked";
import { floorBudget } from "./floor-budget";
import { lightTones, type LightSource, type LightTones } from "./tones";

/**
 * What light does in a fight: it falls on the floor and shows as a rim behind
 * what gives it; on ice, water and glass it is only caught, as a glint. All
 * of it is under or behind the drawing, never a fog over it.
 */
export interface Lamp {
  fx: Fx;
  tones: LightTones;
  budget: ReturnType<typeof floorBudget>;
  /** The fighter whose light it is, where the drawing knows. */
  by?: string;
}
/** Runs `shine` if light is asked for, and there is a scene to light. */
export function withLamp(
  scene: Phaser.Scene | undefined,
  source: LightSource,
  color: number,
  shine: (lamp: Lamp) => void,
  by?: string,
) {
  if (!scene || !lightsOn()) return;
  shine({
    fx: fxFor(scene),
    tones: lightTones(source, color),
    budget: floorBudget(scene),
    by,
  });
}

/** The floor under a fighter or a shot whose middle is at `at`. */
export const under = ({ x, y }: Pt): Pt => ({
  x,
  y: y + WORLD_ART.fighterFeet,
});
/** A flame's or a current's own slow unrest, never a flicker. */
export const breath = (fx: Fx, seed: number, deep = 0) =>
  fx.reduced
    ? 1
    : 1 -
      deep *
        (0.5 +
          0.3 * Math.sin(fx.time / 173 + seed) +
          0.2 * Math.sin(fx.time / 97 + seed * 2.3));

/** Under a floor's lines and warnings (0.28), over what lies on it (-4). */
const TINT_DEPTH = 0.24;
/** How strong a full light lies on the floor: its own colour laid on, which is
 * what shows on a light floor (added light only turns it white), and added. */
const TINT = 0.31,
  ADDED = 0.37;
/** A sprite's reach for a pool's: on Low and with Reduce motion a fifth
 * shorter, with its colour alone, a little fuller. A third of the pixels for a
 * weak phone, and none of its glow budget. */
const FULL = { reach: 0.85, tint: TINT },
  LIGHTER = { reach: 0.68, tint: 0.44 };
/** Light on the floor round `at`, `r` across its half, as far as there is room
 * for it (floor-budget.ts). */
export function pool(
  { fx, tones, budget, by }: Lamp,
  at: Pt,
  r: number,
  light: number,
) {
  if (light <= 0.01) return;
  const room = budget.room(fx.time, at, r * FULL.reach, light, by),
    second = fx.lavish ? room.second : 0,
    between = (k: "reach" | "tint") =>
      LIGHTER[k] + (FULL[k] - LIGHTER[k]) * second,
    wide = r * between("reach") * (0.6 + 0.4 * room.keep),
    left = light * room.keep;
  if (left <= 0.01) return;
  fx.soft(
    at.x,
    at.y,
    wide,
    tones.tint,
    between("tint") * left,
    0.78,
    TINT_DEPTH,
  );
  if (second > 0.02)
    fx.glow(at.x, at.y, wide, tones.light, ADDED * left * second, true);
}

/** How strong a full strike of a boss lights the floor. */
const BROAD = 0.52;
/** A boss's strike on the floor it has just broken: one wide layer at every
 * level, added, since its own colour laid on a floor of that colour is lost.
 * It lies over the floor's lines, so it must make way for every warning. */
export function broadPool(
  { fx, tones, budget, by }: Lamp,
  at: Pt,
  r: number,
  light: number,
) {
  if (light <= 0.01) return;
  const { keep } = budget.room(fx.time, at, r, light, by);
  fx.broadGlow(
    at.x,
    at.y,
    r * (0.6 + 0.4 * keep),
    tones.light,
    BROAD * light * keep,
  );
}

/** A pool shows to about half its size, so a lane's lie this share of it apart:
 * nearer than that they run together, one even band. */
const LANE_STEP = 0.5;
const LANE_POOLS = 14;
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
  { fx, tones, budget }: Lamp,
  at: Pt,
  floorY: number,
  r: number,
  light: number,
  stretchY = 1,
) {
  const left = light * budget.second;
  if (!fx.lavish || left <= 0.01) return;
  fx.lightsStandingAt(floorY - WORLD_ART.fighterFeet * 2, () =>
    fx.glow(at.x, at.y, r, tones.light, 0.25 * left, false, stretchY),
  );
}

/** What draws light that lies on the floor at `y`, among the fighters: over who
 * is behind it, under who is in front of it. */
const amongFighters = (fx: Fx, y: number) => ({
  layer: fx.stand(y),
  lights: (draw: () => void) =>
    fx.lightsStandingAt(y - WORLD_ART.fighterFeet, draw),
});
/** And light over everyone. */
const overAll = (fx: Fx) => ({
  layer: fx.solid,
  lights: (draw: () => void) => draw(),
});

/** A glint, `k` 0 to 1 of its life: a four-pointed star of light.
 * `left` is how much of what it is caught on is still there; `lies`, on the
 * floor among the fighters, or over them all. */
export function glint(
  { fx, tones }: Lamp,
  at: Pt,
  size: number,
  k: number,
  left = 1,
  lies = false,
) {
  const shown = fadeInOut(k, 0.35, 0.5) * 0.8 * left;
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
  const { layer, lights } = lies ? amongFighters(fx, at.y) : overAll(fx);
  lights(() => fx.glow(at.x, at.y, size * 1.5, tones.light, 0.45 * shown));
  layer.fillStyle(tones.tint, 0.7 * shown).fillPoints(star(1.25), true);
  layer.fillStyle(tones.core, shown).fillPoints(star(1), true);
}
