/**
 * A bead at a tail's tip that shines by itself: a shade that comes over the
 * finished picture leaves it, and the soft glow round it, the colors they had
 * in daylight. It lights nothing else, and what is before it stays before it.
 */
import type { DrawFlame, LitFlame } from "./flame-light";
import { newCanvas } from "./paint";
import { type Piece, type Watch, watchPiece } from "./still-seen";

/** A bead's glow, or the bead, as it was just drawn. */
export interface Shining {
  draw: DrawFlame;
  watch: Pick<Watch, "cutTo">;
}
export interface LitBead extends LitFlame {
  /** To be told once everybody is drawn, before any light: what is over it then
   *  stays over it. */
  settle(): void;
}

/** `draw` was just drawn on `over`, inside `piece`: to be asked before anything
 *  is drawn over it. */
export const shining = (
  over: CanvasRenderingContext2D,
  piece: Piece,
  draw: DrawFlame,
): Shining => ({ draw, watch: watchPiece(over, piece, 1) });

/** All that shines of one, inside `piece` of `over`. */
export function lightBead(
  over: CanvasRenderingContext2D,
  { x, y, w, h }: Piece,
  parts: readonly Shining[],
): LitBead {
  const mask = newCanvas(w, h);
  let settled = false;
  return {
    lights: [],
    settle() {
      for (const { draw, watch } of parts) {
        const own = newCanvas(w, h);
        own.c.translate(-x, -y);
        draw(own.c);
        watch.cutTo(own.c);
        mask.c.drawImage(own.canvas, 0, 0);
      }
      settled = true;
    },
    lift() {
      if (!settled)
        throw new Error("A bead that shines: nobody asked what is before it");
      const kept = newCanvas(w, h);
      kept.c.drawImage(over.canvas, x, y, w, h, 0, 0, w, h);
      kept.c.globalCompositeOperation = "destination-in";
      kept.c.drawImage(mask.canvas, 0, 0);
      return (to) => {
        to.save();
        to.setTransform(1, 0, 0, 1, 0, 0);
        to.drawImage(kept.canvas, x, y);
        to.restore();
      };
    },
  };
}
