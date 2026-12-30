/** One piece of land out of doors, as pictures the camera goes along. */
import { newCanvas, type Picture } from "../engine/paint";

export interface Land {
  /** The sky and the hills: they go along with the camera, most of the way. */
  far: Picture;
  /** The same while its sun goes down, and the color of the sky over it. */
  dusk?: {
    far: (c: CanvasRenderingContext2D, gone: number) => void;
    above: (gone: number) => string;
  };
  /** The ground, from the eye line down. */
  land: Picture;
  /** What on it never keeps still, and what stands before that. */
  alive?: (c: CanvasRenderingContext2D, t: number, gone: number) => void;
  /** What stands nearer to us than whoever is on its road: each covers them
   *  as far as its foot is lower (`y`) than theirs. */
  nearer?: { y: number; picture: Picture };
}
/** How far down the ground goes on under the comic pictures' own foot, for a
 *  frame this tall. */
export const LOWEST = 1160;

/** That piece of the comic pictures' space, painted at `dense` pixels a unit. */
export function painting(
  at: { x: number; y: number; w: number; h: number },
  dense: number,
  paint: (c: CanvasRenderingContext2D) => void,
): Picture {
  const { canvas, c } = newCanvas(at.w * dense, at.h * dense);
  c.setTransform(dense, 0, 0, dense, -at.x * dense, -at.y * dense);
  paint(c);
  return { canvas, ...at };
}
