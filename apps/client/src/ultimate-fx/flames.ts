import { smoothstep } from "../animation/fade-curves";
import { flameAlone, HAIR } from "../fire/burning";
import { FIRE, type FireTones } from "../fire/tones";
import { fxFor } from "../fx-engine";
import type { G } from "../fx-kits";

/** Single flames for the fire ultimates and moves, by how those place them. */
/**
 * How a flame is shaped: one `lick`; a `fork` of two tips from one foot; a
 * `curl` that bends one way and back.
 */
export type FlameShape = "lick" | "fork" | "curl";
/**
 * A flame that flares up and goes out: `tall`, the share of its height, and
 * `alpha`. Up by `rises`, going from `goes`, out at `out` (in `k`'s own unit).
 * It fades at its full height: a flame that shrank away would end as a speck.
 */
export const flare = (k: number, rises: number, goes: number, out = 1) => ({
  tall: smoothstep(0, rises, k),
  alpha: 1 - smoothstep(goes, out, k),
});

/**
 * A tongue of fire standing at (x, y); `beat` is its own time in radians, and
 * `blown` how far the wind carries its tip aside.
 */
export function flameTongue(
  g: G,
  x: number,
  y: number,
  wide: number,
  tall: number,
  beat: number,
  alpha = 1,
  { tones = FIRE, blown = 0 }: { tones?: FireTones; blown?: number } = {},
) {
  const fx = fxFor(g.scene);
  flameAlone(fx, {
    x,
    y,
    wide: wide * 2.4,
    tall: tall * 1.2,
    seed: Math.round(x * 0.37 + wide * 5),
    time: beat * 85,
    tones,
    alpha,
    turn: Math.atan2(blown, tall),
    depth: g.depth - HAIR,
  });
}

/** Fire drawn out along `way` from (x, y): behind what flies, or blown on. */
export function flameTail(
  g: G,
  x: number,
  y: number,
  wide: number,
  long: number,
  way: number,
  beat: number,
  alpha = 1,
  tones: FireTones = FIRE,
  shape: FlameShape = "lick",
) {
  flameAlone(fxFor(g.scene), {
    x,
    y,
    wide: wide * 2.4,
    tall: long * 1.15,
    seed: wide * 5 + (shape === "fork" ? 3 : shape === "curl" ? 7 : 0),
    time: beat * 70,
    tones,
    alpha,
    turn: way + Math.PI / 2,
    depth: g.depth - HAIR,
  });
}
