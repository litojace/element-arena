/**
 * A bead at a tail's tip that shines by itself: a shade that comes over the
 * finished picture leaves it, and the soft glow round it, the colors they had
 * in daylight. It lights nothing else: not its tail, not the cap that holds it.
 * What is before it stays before it.
 */
import type { DrawFlame, LitFlame } from "./flame-light";
import { newCanvas } from "./paint";
import { type Piece, watchPiece } from "./still-seen";

/** What of a picture of its own is still seen of what was drawn. */
type SeenOf = () => HTMLCanvasElement;
export interface ShiningBead {
  /** Its glow, but where its tail is before that. */
  glow: HTMLCanvasElement;
  /** Draws it again, alone. */
  ball: DrawFlame;
  /** Draws its cap again: what is before it, and doesn't shine. */
  cap: DrawFlame;
}
export interface LitBead extends LitFlame {
  /** To be told once everybody is drawn, before any light: what is over it then
   *  stays over it. */
  settle(): void;
}

/** A canvas of `piece`, its pen where the picture has it. */
function canvasOf({ x, y, w, h }: Piece) {
  const own = newCanvas(w, h);
  own.c.translate(-x, -y);
  return own;
}
/** `glow` was just drawn on `over`, inside `piece`: says what is left of it once
 *  something was drawn over that. */
export function watchGlow(
  over: CanvasRenderingContext2D,
  piece: Piece,
  glow: DrawFlame,
): SeenOf {
  const watch = watchPiece(over, piece, 1);
  return () => {
    const { canvas, c } = canvasOf(piece);
    glow(c);
    watch.cutTo(c);
    return canvas;
  };
}

/** One that was just drawn, cap and all, inside `piece` of `over`. */
export function lightBead(
  over: CanvasRenderingContext2D,
  piece: Piece,
  { glow, ball, cap }: ShiningBead,
): LitBead {
  const { x, y, w, h } = piece,
    watch = watchPiece(over, piece, 1),
    shines = canvasOf(piece);
  shines.c.drawImage(glow, x, y);
  ball(shines.c);
  shines.c.globalCompositeOperation = "destination-out";
  cap(shines.c);
  let settled = false;
  return {
    lights: [],
    settle() {
      watch.cutTo(shines.c);
      settled = true;
    },
    lift() {
      if (!settled)
        throw new Error("A bead that shines: nobody asked what is before it");
      const kept = canvasOf(piece);
      kept.c.drawImage(over.canvas, x, y, w, h, x, y, w, h);
      kept.c.globalCompositeOperation = "destination-in";
      kept.c.drawImage(shines.canvas, x, y);
      return (to) => {
        to.save();
        to.setTransform(1, 0, 0, 1, 0, 0);
        to.drawImage(kept.canvas, x, y);
        to.restore();
      };
    },
  };
}
