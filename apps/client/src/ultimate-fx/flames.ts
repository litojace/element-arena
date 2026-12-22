import { mixColour } from "../animation/colour-cycle";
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

/** The way a flame burns from its foot: its length and its direction. */
interface Way {
  long: number;
  /** From the foot to the tip, one unit long. */
  x: number;
  y: number;
}
const UP = { x: 0, y: -1 };
/** One tongue's outline: a fat foot at (x, y) drawn out to a bent tip. */
function tongue(x: number, y: number, wide: number, way: Way, lean: number) {
  const left: { x: number; y: number }[] = [],
    right: { x: number; y: number }[] = [],
    steps = 6;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps,
      // Fullest a fifth of the way up, then drawn out to its point.
      w = wide * (k < 0.2 ? 0.72 + 1.4 * k : 1 - ((k - 0.2) / 0.8) ** 1.25),
      bend = lean * k * k,
      at = (side: number) => ({
        x: x + way.x * way.long * k - way.y * (bend + side),
        y: y + way.y * way.long * k + way.x * (bend + side),
      });
    left.push(at(-w));
    right.push(at(w));
  }
  return [...left, ...right.reverse()];
}

/** The tones a flame is laid in: share of its width, share of its length. */
function layers(
  g: G,
  tones: FireTones,
  long: number,
  alpha: number,
  shape: (wide: number, tall: number) => { x: number; y: number }[],
) {
  const layer = (color: number, w: number, k: number) =>
    g.fillStyle(color, alpha).fillPoints(shape(w, k), true);
  layer(tones.ink, 1.24, 1.1);
  layer(tones.deep, 1, 1);
  layer(tones.body, 0.76, 0.8);
  layer(tones.gold, 0.5, 0.56);
  if (long > 22) layer(tones.pale, 0.26, 0.34);
}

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
  if (alpha <= 0 || tall <= 1) return;
  const h = tall * (1 + 0.16 * Math.sin(beat)),
    lean = blown + wide * 0.9 * Math.sin(beat * 0.7 + 1);
  layers(g, tones, tall, alpha, (w, k) =>
    tongue(x, y, wide * w, { ...UP, long: h * k }, lean * k),
  );
}

/** Fire drawn out behind something that flies: from (x, y) back along `way`. */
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
) {
  if (alpha <= 0 || long <= 1) return;
  const h = long * (1 + 0.12 * Math.sin(beat)),
    lean = wide * 0.8 * Math.sin(beat * 0.7 + 1),
    to = { x: Math.cos(way), y: Math.sin(way) };
  layers(g, tones, long, alpha, (w, k) =>
    tongue(x, y, wide * w, { ...to, long: h * k }, lean * k),
  );
}
