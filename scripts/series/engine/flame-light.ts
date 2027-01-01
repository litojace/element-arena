/**
 * A tail's flame shines by itself, whatever shade is laid over the picture: it
 * stays the color it is drawn in, and lights what is about it a little, warm.
 * Neither falls on what is before it. So as it goes behind somebody it is warm
 * to its last spot, and its light is never switched on or off.
 */
import { newCanvas } from "./paint";
import { type Piece, type Watch, watchPiece } from "./still-seen";

/** Draws a flame again as it was drawn, the picture's own pixels under it. */
export type DrawFlame = (c: CanvasRenderingContext2D) => void;
export interface Flame {
  /** How far it shines by itself, 0 to 1. */
  shines: number;
  /** How far it has drawn in, 0 to 1. */
  small: number;
  draw: DrawFlame;
}
/** `draw` with the pen as `c` has it now, wherever it is drawn. */
export function asHere(
  c: CanvasRenderingContext2D,
  draw: DrawFlame,
): DrawFlame {
  const { a, b, c: skew, d, e, f } = c.getTransform(),
    alpha = c.globalAlpha;
  return (to) => {
    to.save();
    to.transform(a, b, skew, d, e, f);
    to.globalAlpha = alpha;
    draw(to);
    to.restore();
  };
}
/** Draws one with `c` as it is, and knows how to do so again elsewhere. */
export function drawAgain(
  c: CanvasRenderingContext2D,
  draw: DrawFlame,
): DrawFlame {
  draw(c);
  return asHere(c, draw);
}

/** A light on the picture that falls only on what `cutTo` leaves of it. */
export interface FlameLight extends Pick<Watch, "cutTo"> {
  piece: Piece;
  /** Its middle, in the picture's own pixels, and how far it reaches. */
  x: number;
  y: number;
  reach: number;
  color: readonly [number, number, number];
  power: number;
}
export interface LitFlame {
  lights: readonly FlameLight[];
  /** Takes what is seen of the flame itself out of the picture, before a shade;
   *  what comes back lays it over that. */
  lift(): (over: CanvasRenderingContext2D) => void;
}

const WARM = [1, 0.62, 0.28] as const;
/** In halves of the flame's own width, how far its light reaches, and how far
 *  under its middle that of its tail's pale end is: what a flame that has drawn
 *  in no longer hides, and any shade turns gray. */
const ABOUT = { reach: 5, down: 0, power: 0.3 } as const,
  LIGHTS_UNDER = { reach: 6, down: 2.4, power: 0.3 } as const;
/** All of a flame is so far from its middle, in the same. */
export const WHOLE = 3.2;
/** Where its light falls is watched at a quarter of the picture's size. */
const SOFT = 1 / 4;

export const pieceAbout = (x: number, y: number, far: number): Piece => ({
  ...{ x: Math.floor(x - far), y: Math.floor(y - far) },
  ...{ w: Math.ceil(2 * far), h: Math.ceil(2 * far) },
});

/** Lights one that was just drawn on `over`, its middle at (x, y), `half` as
 *  wide: to be asked before anything is drawn over it. */
export function lightFlame(
  over: CanvasRenderingContext2D,
  { x, y, half }: { x: number; y: number; half: number },
  { shines, small, draw }: Flame,
): LitFlame {
  const whole = pieceAbout(x, y, WHOLE * half),
    itself = watchPiece(over, whole, 1);
  const lights = [
    { ...ABOUT, power: ABOUT.power * shines },
    { ...LIGHTS_UNDER, power: LIGHTS_UNDER.power * small },
  ]
    .filter(({ power }) => power > 0)
    .map(({ reach, down, power }) => {
      const at = { x, y: y + down * half, reach: reach * half },
        piece = pieceAbout(at.x, at.y, at.reach);
      return {
        ...{ ...at, color: WARM, power, piece },
        ...watchPiece(over, piece, SOFT),
      };
    });
  return {
    lights,
    lift() {
      const { canvas, c } = newCanvas(whole.w, whole.h);
      c.translate(-whole.x, -whole.y);
      draw(c);
      itself.cutTo(c);
      return (to) => {
        to.save();
        to.setTransform(1, 0, 0, 1, 0, 0);
        to.globalAlpha = shines;
        to.drawImage(canvas, whole.x, whole.y);
        to.restore();
        itself.shaded();
        for (const light of lights) light.shaded();
      };
    },
  };
}
