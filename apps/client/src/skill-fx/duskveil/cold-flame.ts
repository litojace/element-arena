import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flameTrail, HAIR } from "../../fire/burning";
import type { FireTones } from "../../fire/tones";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import type { MoveFx } from "../move";

/** The cold fire all of Duskveil's skills burn with: the wraith's own light. */
export interface ColdTones {
  ink: number;
  flame: number;
  light: number;
  bone: number;
}
/** With a little of the move's colour in it, so a skin's shows. */
export const coldOf = (color: number): ColdTones => ({
  ink: WRAITH.ink,
  flame: mixColour(WRAITH.flame, color, 0.2),
  light: mixColour(WRAITH.cold, color, 0.12),
  bone: WRAITH.bone,
});

/** One for each color, as its flames ask for it every frame. */
const known = new Map<number, FireTones>();
/** Those tones as fire (fire/tones.ts). */
export function coldFire(color: number) {
  let fire = known.get(color);
  if (!fire) {
    const { ink, flame, light, bone } = coldOf(color);
    fire = {
      burns: "ghost",
      ink: mixColour(ink, flame, 0.18),
      deep: mixColour(flame, ink, 0.35),
      body: flame,
      gold: light,
      pale: mixColour(light, bone, 0.7),
    };
    known.set(color, fire);
  }
  return fire;
}

/** A cold flame of size `r`, streaming off (x, y) along `dir`. */
export function coldFlame(
  g: G,
  x: number,
  y: number,
  r: number,
  dir: number,
  seconds: number,
  color: number,
  alpha = 1,
  /** Under what is drawn on `g`, or over it. */
  lies: "under" | "over" = "under",
) {
  flameTrail(fxFor(g.scene), {
    x,
    y,
    wide: r * 2.5,
    tall: r * 3.6,
    seed: 0,
    time: seconds * 1000,
    tones: coldFire(color),
    alpha,
    turn: dir + Math.PI / 2,
    depth: g.depth + (lies === "over" ? HAIR : -HAIR),
  });
}

/** A flame going out: soot curls off it, and that is all that is left. */
export const soot = (fx: Fx, x: number, y: number, count: number) =>
  fx.burst({
    x,
    y,
    z: 10,
    count,
    kind: "smoke",
    color: [WRAITH.shade, 0x2a1846],
    speed: [8, 34],
    up: [18, 46],
    life: [0.35, 0.65],
    size: [4, 7.5],
    drag: 2,
  });

const LICKS = 240,
  /** From the lantern's middle to where the flame starts: at its glass, so
   * the flame's foot never hangs in the air beside it. */
  OUT = 3;
/** A lick of cold flame let out of Duskveil's own lantern, along the aim. */
export const letOut =
  (size: number): NonNullable<MoveFx["cast"]> =>
  (scene, _a, x, y, angle, color, shot, at) => {
    const fx = fxFor(scene);
    shot(LICKS, (k) => {
      const from = landmark(at, "duskveil", "lantern") ?? at?.() ?? { x, y };
      coldFlame(
        fx.solid,
        from.x + Math.cos(angle) * OUT,
        from.y + Math.sin(angle) * OUT,
        size * (1 - 0.55 * k),
        angle,
        k * 0.24,
        color,
        1 - smoothstep(0.3, 1, k),
      );
    });
  };
