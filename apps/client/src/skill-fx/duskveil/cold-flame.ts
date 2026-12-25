import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { leaf, type Pt } from "../../ultimate-fx/solids";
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

/** Three tongues of flame with an edge, streaming off (x, y) along `dir`. */
export function coldFlame(
  g: G,
  x: number,
  y: number,
  r: number,
  dir: number,
  seconds: number,
  tones: ColdTones,
  alpha = 1,
) {
  const tongues = [-0.62, 0.62, 0].map((side, i) => {
      const lick = Math.sin(seconds * 13 + i * 2.1),
        a = dir + side * 0.5 + lick * 0.14,
        long = r * (i === 2 ? 2.5 : 1.7) * (1 + 0.14 * lick);
      return {
        base: {
          x: x - Math.sin(dir) * side * r * 0.6,
          y: y + Math.cos(dir) * side * r * 0.6,
        },
        tip: { x: x + Math.cos(a) * long, y: y + Math.sin(a) * long },
        half: r * (i === 2 ? 0.86 : 0.6),
      };
    }),
    layer = (grow: number, share: number, color: number) => {
      for (const t of tongues) {
        const tip: Pt = {
          x: t.base.x + (t.tip.x - t.base.x) * share,
          y: t.base.y + (t.tip.y - t.base.y) * share,
        };
        leaf(g, t.base, tip, t.half * share + grow, color, alpha, 1);
      }
    };
  layer(1.8, 1.08, tones.ink);
  layer(0, 1, tones.flame);
  layer(0, 0.6, tones.light);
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
    const fx = fxFor(scene),
      tones = coldOf(color);
    shot(LICKS, (k) => {
      const from = landmark(at, "duskveil", "lantern") ?? at?.() ?? { x, y };
      coldFlame(
        fx.solid,
        from.x + Math.cos(angle) * OUT,
        from.y + Math.sin(angle) * OUT,
        size * (1 - 0.55 * k),
        angle,
        k * 0.24,
        tones,
        1 - smoothstep(0.3, 1, k),
      );
    });
  };
