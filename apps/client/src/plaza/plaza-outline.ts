/**
 * How far a point is outside a painted fighter: worked out once, from its
 * sprite's pixels while they are still in hand (plaza-sprite.ts), and looked
 * up after that (whoever hides a bulb: plaza-bulb-cover.ts).
 */

/** A square of the outline's grid, in the sprite's units: a third of the
 *  finest line the Plaza shows. */
const CELL = 3;
/** Solid from here (of 255): the ground shadow and glows aren't. */
const SOLID = 128;
/** One step across, and one corner to corner, in tenths of a square. */
const STEP = 10,
  CORNER = 14;
/** Farther than this many tenths is as far as it tells. */
const FAR = 255;

export interface Outline {
  /** The grid's squares across and down, and how far each one's middle is
   *  from the nearest solid one (tenths of a square). */
  w: number;
  h: number;
  far: Uint8Array;
}

/** The outline of a picture `k` pixels a unit. */
export function outlineOf(
  { data, width, height }: Pick<ImageData, "data" | "width" | "height">,
  k: number,
): Outline {
  const w = Math.ceil(width / k / CELL),
    h = Math.ceil(height / k / CELL),
    far = new Uint8Array(w * h).fill(FAR);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = Math.min(width - 1, Math.floor((x + 0.5) * CELL * k)),
        py = Math.min(height - 1, Math.floor((y + 0.5) * CELL * k));
      if (data[(py * width + px) * 4 + 3] >= SOLID) far[y * w + x] = 0;
    }
  const from = (x: number, y: number, dx: number, dy: number) => {
    const nx = x + dx,
      ny = y + dy;
    if (nx < 0 || nx >= w || ny < 0 || ny >= h) return FAR;
    return Math.min(FAR, far[ny * w + nx] + (dx && dy ? CORNER : STEP));
  };
  // Down and right, then up and left, each from the squares already told.
  for (const way of [1, -1])
    for (let i = 0; i < w * h; i++) {
      const at = way > 0 ? i : w * h - 1 - i,
        x = at % w,
        y = (at - x) / w;
      far[at] = Math.min(
        far[at],
        from(x, y, -way, 0),
        from(x, y, -way, -way),
        from(x, y, 0, -way),
        from(x, y, way, -way),
      );
    }
  return { w, h, far };
}

/** How far (x, y) of the picture is outside it (units; 0 on it). */
export function outsideBy({ w, h, far }: Outline, x: number, y: number) {
  const cx = x / CELL - 0.5,
    cy = y / CELL - 0.5,
    x0 = Math.floor(cx),
    y0 = Math.floor(cy),
    u = cx - x0,
    v = cy - y0,
    at = (x: number, y: number) =>
      x < 0 || x >= w || y < 0 || y >= h ? FAR : far[y * w + x];
  // Between the four squares round it, so it never jumps.
  const tenths =
    (at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) +
    (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v;
  return (tenths / STEP) * CELL;
}

/** Each painted sprite's. */
const outlines = new WeakMap<object, Outline>();
export const keepOutline = (sprite: object, outline: Outline) =>
  void outlines.set(sprite, outline);
export const outlineFor = (sprite: CanvasImageSource) => outlines.get(sprite);
