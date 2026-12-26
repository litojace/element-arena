/**
 * The die-cut edge every sticker shares: a cream rim that follows the
 * drawing, and a thin ink line round the rim, so it reads on any court,
 * chat page or Plaza lawn without a box behind it.
 */

/** A sticker is drawn in a square this many units a side, and saved so. */
export const STICKER_SIZE = 256;
/** The rim's width and the ink's, in the sticker's units. */
const RIM = 9;
const INK = 4;
/** How far a drawing must stay from the sticker's sides: its rim's room. */
export const STICKER_MARGIN = RIM + INK + 1;
const CREAM = "#fff6e0";
const INK_COLOUR = "#1b1420";

export function stickerCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STICKER_SIZE;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) throw new Error("sticker-paint: no 2D context for a sticker");
  return { canvas, c };
}

/** Blur that rounds off a rim's pricks (a feather's or a spark's tip). */
const SMOOTH = 2.5;

/** The drawing's shape, `by` units fatter all round, in one flat colour. */
function fattened(source: HTMLCanvasElement, by: number, colour: string) {
  const { canvas, c } = stickerCanvas();
  const grown = grow(source, by);
  c.filter = `blur(${SMOOTH}px)`;
  c.drawImage(grown, 0, 0);
  c.filter = "none";
  const image = c.getImageData(0, 0, STICKER_SIZE, STICKER_SIZE);
  // Back to a crisp edge, a pixel of anti-aliasing wide, where it was.
  for (let i = 3; i < image.data.length; i += 4)
    image.data[i] = Math.max(0, Math.min(255, (image.data[i] - 127) * 5 + 127));
  c.putImageData(image, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = colour;
  c.fillRect(0, 0, STICKER_SIZE, STICKER_SIZE);
  return canvas;
}

/** `source` drawn at every turn `by` units off: its shape, grown. */
function grow(source: HTMLCanvasElement, by: number) {
  const { canvas, c } = stickerCanvas();
  const turns = 48;
  for (let i = 0; i < turns; i++) {
    const a = (i / turns) * Math.PI * 2;
    c.drawImage(source, Math.cos(a) * by, Math.sin(a) * by);
    c.drawImage(source, (Math.cos(a) * by) / 2, (Math.sin(a) * by) / 2);
  }
  return canvas;
}

/** How opaque a pixel is before the rim follows it: past blush and glow. */
const SOLID = 150;
/** The smallest separate piece that gets a rim: a rig's own specks don't. */
const LEAST_PIECE = 420;

/** The pixels beside pixel `i`, inside the sticker. */
function neighbours(i: number) {
  const x = i % STICKER_SIZE,
    y = Math.floor(i / STICKER_SIZE);
  const out: number[] = [];
  if (x > 0) out.push(i - 1);
  if (x < STICKER_SIZE - 1) out.push(i + 1);
  if (y > 0) out.push(i - STICKER_SIZE);
  if (y < STICKER_SIZE - 1) out.push(i + STICKER_SIZE);
  return out;
}

/** Clear every separate piece of `solid` (one byte a pixel) under `least`. */
function dropSpecks(solid: Uint8Array, least: number) {
  const seen = new Uint8Array(solid.length);
  for (let first = 0; first < solid.length; first++) {
    if (!solid[first] || seen[first]) continue;
    const piece = [first];
    seen[first] = 1;
    for (let i = 0; i < piece.length; i++)
      for (const next of neighbours(piece[i]))
        if (solid[next] && !seen[next]) {
          seen[next] = 1;
          piece.push(next);
        }
    if (piece.length < least) for (const i of piece) solid[i] = 0;
  }
}

/** The widest see-through gap that is a hole, not a shape of its own. */
const GAP = 320;

/** Fill the small gaps `c`'s shape closes round, in its own colour. */
function fillGaps(c: CanvasRenderingContext2D, colour: string) {
  const { data } = c.getImageData(0, 0, STICKER_SIZE, STICKER_SIZE);
  const open = Uint8Array.from({ length: STICKER_SIZE ** 2 }, (_, i) =>
    data[i * 4 + 3] < 255 ? 1 : 0,
  );
  const holes = open.slice();
  dropSpecks(open, GAP);
  c.globalCompositeOperation = "source-over";
  c.fillStyle = colour;
  holes.forEach((hole, i) => {
    if (hole && !open[i])
      c.fillRect(i % STICKER_SIZE, Math.floor(i / STICKER_SIZE), 1, 1);
  });
}

/** The sides where `solid` leaves no room for the rim. */
function crowdedSides(solid: Uint8Array) {
  const over = new Set<string>();
  solid.forEach((v, i) => {
    if (!v) return;
    const x = i % STICKER_SIZE,
      y = Math.floor(i / STICKER_SIZE);
    if (x < STICKER_MARGIN) over.add("left");
    if (y < STICKER_MARGIN) over.add("top");
    if (x >= STICKER_SIZE - STICKER_MARGIN) over.add("right");
    if (y >= STICKER_SIZE - STICKER_MARGIN) over.add("bottom");
  });
  return [...over];
}

/**
 * The drawing's solid shape, which the rim follows: not a glow or a blush
 * fading out past it, nor a rig's stray specks. Throws when it leaves no
 * room for the rim, so a sticker is never saved with a flat side.
 */
function solidShape(drawing: HTMLCanvasElement, id: string) {
  const { canvas, c } = stickerCanvas();
  c.drawImage(drawing, 0, 0);
  const image = c.getImageData(0, 0, STICKER_SIZE, STICKER_SIZE);
  const strength = (i: number) =>
    Math.max(0, Math.min(255, (image.data[i * 4 + 3] - SOLID) * 4));
  const solid = Uint8Array.from({ length: STICKER_SIZE ** 2 }, (_, i) =>
    strength(i) ? 1 : 0,
  );
  dropSpecks(solid, LEAST_PIECE);
  const sides = crowdedSides(solid);
  if (sides.length)
    throw new Error(
      `die-cut: the sticker "${id}" is drawn into its rim's room (${sides.join(", ")})`,
    );
  solid.forEach((v, i) => (image.data[i * 4 + 3] = v ? strength(i) : 0));
  c.putImageData(image, 0, 0);
  return canvas;
}

/** The drawing without what fades out past its solid shape. */
function trimmed(drawing: HTMLCanvasElement, shape: HTMLCanvasElement) {
  const { canvas, c } = stickerCanvas();
  c.drawImage(grow(shape, 1.5), 0, 0);
  c.globalCompositeOperation = "source-in";
  c.drawImage(drawing, 0, 0);
  return canvas;
}

/** The sticker `id`'s drawing on its cream rim and ink line. */
export function dieCut(drawing: HTMLCanvasElement, id: string) {
  const shape = solidShape(drawing, id);
  const { canvas, c } = stickerCanvas();
  c.drawImage(fattened(shape, RIM + INK, INK_COLOUR), 0, 0);
  fillGaps(c, INK_COLOUR);
  c.globalCompositeOperation = "source-atop";
  const rim = fattened(shape, RIM, CREAM);
  fillGaps(rim.getContext("2d")!, CREAM);
  c.drawImage(rim, 0, 0);
  c.drawImage(trimmed(drawing, shape), 0, 0);
  return canvas;
}
