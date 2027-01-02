/**
 * Birds on the wing pass behind the notes ringing at the fountain, their
 * names too (docs/keeper-notes.md, "What you see"; the owner, 22 Dec 2026:
 * the notes stand over everything there). The Plaza's own order stays as it
 * is, for a bird may well fly in front of someone who stands in front of the
 * fountain: a bird that crosses a note is drawn on a small layer of its own,
 * the note is cut out of it, and the layer goes where the bird would.
 */
import { canvas2d } from "../../app/canvas2d";
import { GFX } from "../../hub-art/gfx";
import type { FlyingBird } from "../plaza-birds";
import { screenBox, type Drawable } from "../plaza-depth";
import { NOTE_FOOT, NOTE_HEAD } from "./note-places";
import { drawMark, type NoteMark } from "./notes-art";

type G = CanvasRenderingContext2D;

/** How far a flying bird reaches from its middle, wings and all (px). */
const BIRD = 30;
/** How far a note and its name reach to each side of its head's middle, and
 * on the rim, where its name is lower, under it. */
const NOTE_SIDE = 26,
  RIM_FOOT = 46;
/** How much wider than their footprint someone is seen, to each side. */
const SHOULDERS = 14;

const crosses = (n: NoteMark, x: number, y: number) =>
  n.alpha > 0 &&
  Math.abs(n.x - x) < BIRD + NOTE_SIDE * n.size &&
  y + BIRD > n.y - NOTE_HEAD * n.size &&
  y - BIRD < n.y + (n.rim ? RIM_FOOT : NOTE_FOOT * n.size);

/** The notes still seen once `d` is drawn over the fountain: one whose head
 * a person stands before has nothing left to keep whole. (A pet is too small
 * to hide one.) */
export function notStoodBefore(notes: readonly NoteMark[], d: Drawable) {
  if (d.name !== "me" && d.name !== "body") return notes;
  const at = screenBox({ ...d, sw: 0 });
  return notes.filter(
    ({ x, y }) =>
      x < at.x0 - SHOULDERS || x > at.x1 + SHOULDERS || y < at.y0 || y > at.y1,
  );
}

let layer: HTMLCanvasElement | undefined;

/** Draw a flying bird and its shadow, both behind `notes`. */
export function drawFlyingBird(
  g: G,
  notes: readonly NoteMark[],
  { kind, beat, x, y, up, size, face, shade }: FlyingBird,
) {
  drawBehind(g, notes, x, y, (to) => GFX.shadow(to, x, y, ...shade));
  drawBehind(g, notes, x, y - up, (to) =>
    GFX.bird(to, kind, "fly", beat, x, y - up, size, face),
  );
}

/** Draw something no larger than a bird, its middle at (x, y). */
function drawBehind(
  g: G,
  notes: readonly NoteMark[],
  x: number,
  y: number,
  draw: (to: G) => void,
) {
  const over = notes.filter((n) => crosses(n, x, y));
  if (!over.length) return draw(g);
  // Laid on the screen's own pixels, so the bird is as sharp as ever.
  const { a: scale, e, f } = g.getTransform(),
    left = Math.floor((x - BIRD) * scale + e),
    top = Math.floor((y - BIRD) * scale + f),
    side = Math.ceil(2 * BIRD * scale) + 1;
  layer ??= document.createElement("canvas");
  // (It only grows: a size set anew each frame would make it again.)
  if (layer.width < side) layer.width = layer.height = side;
  const l = canvas2d(layer, "a bird behind the Keepers' notes");
  l.setTransform(1, 0, 0, 1, 0, 0);
  l.clearRect(0, 0, side, side);
  l.setTransform(scale, 0, 0, scale, e - left, f - top);
  draw(l);
  l.globalCompositeOperation = "destination-out";
  for (const n of over) drawMark(l, n);
  l.globalCompositeOperation = "source-over";
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(layer, 0, 0, side, side, left, top, side, side);
  g.restore();
}
