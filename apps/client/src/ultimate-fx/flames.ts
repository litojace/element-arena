import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { flameAlone } from "../fire/burning";
import { fxFor } from "../fx-engine";
import type { G } from "../fx-kits";

/**
 * Drawn flames for the fire ultimates and moves: solid tongues in three tones,
 * dark at the edge and pale at the heart, that lick upward. Tools only.
 */
export interface FireTones {
  ink: number;
  deep: number;
  body: number;
  gold: number;
  pale: number;
}
export const FIRE: FireTones = {
  ink: 0x5a1208,
  deep: 0xd8391a,
  body: 0xff7a22,
  gold: 0xffc23c,
  pale: 0xfff0b0,
};

/** Fire in a fighter's colour: a warm one burns as fire does, a skin's cold
 * one in its own tones. */
export const fireTones = (color: number): FireTones =>
  color >> 16 > (color & 0xff) * 1.4
    ? FIRE
    : {
        ink: mixColour(color, 0x120818, 0.78),
        deep: mixColour(color, 0x1c0c30, 0.42),
        body: color,
        gold: mixColour(color, 0xffffff, 0.5),
        pale: mixColour(color, 0xffffff, 0.86),
      };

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
    depth: g.depth - 4e-9,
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
    depth: g.depth - 4e-9,
  });
}
