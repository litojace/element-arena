/**
 * Cut stone at comic size, for any place that has it (docs/story-comics.md,
 * "A new place"): fitted masonry per texel, and round fluted columns, whole
 * or broken. The trail's columns (world/trail/paint/props/) are drawn for a
 * quarter of this size and read flat this near.
 *
 * Lit from the west, as the rest of the Vale is (brush.ts).
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";

/** A wall's stones: how high a course is, how long a block, their colour. */
export interface Masonry {
  course: number;
  block: number;
  seed: number;
  base: RGB;
  /** Moss in the joints, 0 (none) to 1. */
  moss?: number;
}

/**
 * Fitted stone, per texel: courses of blocks, no two of one length, each a
 * little its own colour, worn at the edges, lit along its top and west
 * sides and dark in the joints, pitted, with moss where the damp gathers.
 */
export function masonryAt(x: number, y: number, m: Masonry): RGB {
  const { course, block, seed, base, moss = 0 } = m;
  // Hand-cut: no joint runs quite straight.
  const wx = x + (fbm(x / 37, y / 29, seed, 2) - 0.5) * course * 0.16,
    wy = y + (fbm(x / 41, y / 33, seed + 1, 2) - 0.5) * course * 0.16;
  const row = Math.floor(wy / course);
  const along = wx / block + hash01(row, seed) * 7;
  const cell = Math.floor(along);
  // Each cell's west joint slides, so blocks differ in length.
  const joint = (k: number) => k + (hash01(k * 1.7, row + seed) - 0.5) * 0.5;
  const own =
    along < joint(cell) ? cell - 1 : along >= joint(cell + 1) ? cell + 1 : cell;
  const west = (along - joint(own)) * block,
    east = (joint(own + 1) - along) * block,
    top = wy - row * course,
    foot = course - top;
  const edge = Math.min(west, east, top, foot);
  const id = hash01(own * 3.3, row * 1.9 + seed);
  let col = tone(mix(base, VALE.stoneShade, id * 0.3), (id - 0.5) * 0.22);
  // The face: broad mottling, fine pits.
  col = tone(col, (fbm(x / 26, y / 20, seed + 2, 3) - 0.5) * 0.34);
  col = tone(col, (valueNoise(x / 2.2, y / 2.2, seed + 3) - 0.5) * 0.12);
  const bevel = course * 0.1;
  if (Math.min(west, top) < bevel) col = tone(col, 0.16);
  else if (Math.min(east, foot) < bevel) col = tone(col, -0.2);
  const gap = Math.max(1.2, course * 0.035);
  if (edge < gap) col = tone(mix(col, VALE.stoneDeep, 0.65), -0.12);
  const damp = fbm(x / 90, y / 60, seed + 5, 3) - 0.62 + moss * 0.3;
  if (moss > 0 && damp > 0)
    col = mix(
      col,
      tone(VALE.moss, (valueNoise(x / 3, y / 3, seed + 6) - 0.6) * 0.5),
      clamp01(damp * 5) * clamp01(1.15 - edge / (course * 0.34)) * 0.85,
    );
  return col;
}

/** A round column standing at (x, y): `h` tall, `r` half its width. */
export interface ColumnShape {
  x: number;
  y: number;
  h: number;
  r: number;
  seed: number;
  /** Snapped off: a ragged top and no capital. */
  broken?: boolean;
  /** Distance's haze, 0 (near) to 1. */
  far?: number;
}

/** Light on a round thing at `u` of its half width (-1 west, 1 east). */
export const roundLight = (u: number) => {
  const turn = Math.asin(Math.max(-1, Math.min(1, u)));
  return Math.cos(turn + 0.75) * 0.62 - 0.3;
};

/** Per texel of a fluted drum: `u` across it, `v` down it in px. */
function drumAt(
  x: number,
  y: number,
  u: number,
  v: number,
  drum: number,
  seed: number,
): RGB {
  const turn = Math.asin(Math.max(-1, Math.min(1, u)));
  // Joints between drums curve down toward the eye, which looks up at them.
  const curved = v + Math.sqrt(Math.max(0, 1 - u * u)) * drum * 0.07;
  const at = ((curved % drum) + drum) % drum;
  const id = hash01(Math.floor(curved / drum), seed);
  let col = tone(VALE.stone, roundLight(u) + (id - 0.5) * 0.14);
  // Flutes: each a shallow trough, shaded on its west side, lit on its east.
  const flute = (((turn / Math.PI) * 11 + 0.5) % 1) + 0.0;
  const f = ((flute % 1) + 1) % 1;
  col = tone(col, (f - 0.5) * 0.3 - (f < 0.12 ? 0.22 : 0));
  col = tone(col, (fbm(x / 22, y / 34, seed + 2, 3) - 0.5) * 0.4);
  col = tone(col, (valueNoise(x / 2, y / 2, seed + 3) - 0.5) * 0.14);
  if (at < 2.4) col = tone(mix(col, VALE.stoneDeep, 0.6), -0.1);
  else if (at < 6) col = tone(col, 0.12);
  // Rain streaks down from each joint; lichen in patches.
  if (valueNoise(x / 5, seed, seed + 4) > 0.7)
    col = tone(col, -0.16 * clamp01(1 - at / (drum * 0.7)));
  const lichen = fbm(x / 40, y / 40, seed + 8, 3);
  if (lichen > 0.6)
    col = mix(col, VALE.moss, clamp01((lichen - 0.6) * 4) * 0.5);
  return col;
}

/** A stone slab of a column's foot or head: a rounded box, lit on its top. */
function slab(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  h: number,
  seed: number,
) {
  const box = () => {
    c.beginPath();
    c.roundRect(x - r, y - h, r * 2, h, h * 0.22);
  };
  box();
  grain(c, { x: x - r, y: y - h, w: r * 2, h }, 1.5, (tx, ty) => {
    const v = (ty - (y - h)) / h;
    let col = tone(VALE.stone, roundLight((tx - x) / r) * 0.8);
    col = tone(col, v < 0.18 ? 0.2 : v > 0.8 ? -0.25 : 0);
    col = tone(col, (fbm(tx / 14, ty / 12, seed, 3) - 0.5) * 0.4);
    return [...col, 255];
  });
  box();
  ink(c, 2.4, 0.8);
}

/** A fluted column: on two slabs, with its capital, or snapped off. */
export function column(c: Ctx, s: ColumnShape) {
  const { x, y, h, r, seed, broken = false, far = 0 } = s;
  const n = rng(seed);
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + r * 1.7, y - r * 0.05, r * 2.6, r * 0.26, 0, 0, Math.PI * 2);
    g.fill();
  });
  const foot = r * 0.62;
  const top = y - h + (broken ? 0 : r * 0.7);
  // The shaft narrows a little upward.
  const half = (ty: number) => r * (0.86 + 0.14 * clamp01((ty - top) / h));
  const rag: [number, number][] = [];
  for (let k = 0; k <= 10; k++) {
    const u = k / 10;
    rag.push([
      x - half(top) + u * 2 * half(top),
      top + (broken ? (n() * 0.8 + Math.abs(u - 0.32) * 0.9) * r : 0),
    ]);
  }
  const shaft = () => {
    c.beginPath();
    c.moveTo(x - half(y), y - foot);
    rag.forEach(([px, py]) => c.lineTo(px, py));
    c.lineTo(x + half(y), y - foot);
    c.closePath();
  };
  shaft();
  c.fillStyle = css(VALE.stone);
  c.fill();
  shaft();
  grain(
    c,
    { x: x - r, y: top - 4, w: r * 2, h: y - foot - top + 8 },
    1.5,
    (tx, ty) => [
      ...drumAt(tx, ty, (tx - x) / half(ty), ty - top, r * 1.9, seed),
      255,
    ],
  );
  shaft();
  ink(c, 2.6, 0.85);
  if (broken) {
    // The fresh break: paler stone along the ragged lip.
    c.beginPath();
    rag.forEach(([px, py], k) => (k ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.lineWidth = pen(r * 0.173);
    c.strokeStyle = css(tone(VALE.stone, 0.4), 0.7);
    c.save();
    c.clip(outlineOf(x, y - foot, half, rag));
    c.stroke();
    c.restore();
  } else {
    slab(c, x, top + r * 0.02, r * 1.08, r * 0.3, seed + 5);
    slab(c, x, top - r * 0.26, r * 1.34, r * 0.42, seed + 6);
  }
  slab(c, x, y - r * 0.3, r * 1.14, r * 0.34, seed + 7);
  slab(c, x, y, r * 1.38, r * 0.34, seed + 8);
  if (far > 0) {
    c.save();
    c.beginPath();
    c.rect(x - r * 1.45, y - h - r * 0.6, r * 2.9, h + r * 0.62);
    c.clip();
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = css(VALE.haze, far);
    c.clip(standing(x, y, h, r, foot, half, rag, broken));
    c.fillRect(x - r * 1.45, y - h - r * 0.6, r * 2.9, h + r * 0.62);
    c.restore();
  }
}

/** The shaft as a path of its own, to draw inside it. */
function outlineOf(
  x: number,
  y: number,
  half: (y: number) => number,
  rag: readonly [number, number][],
) {
  const p = new Path2D();
  p.moveTo(x - half(y), y);
  rag.forEach(([px, py]) => p.lineTo(px, py));
  p.lineTo(x + half(y), y);
  p.closePath();
  return p;
}

/** The whole column's silhouette (shaft and slabs), to pale with distance. */
function standing(
  x: number,
  y: number,
  h: number,
  r: number,
  foot: number,
  half: (y: number) => number,
  rag: readonly [number, number][],
  broken: boolean,
) {
  const p = outlineOf(x, y - foot, half, rag);
  p.rect(x - r * 1.38, y - r * 0.34, r * 2.76, r * 0.34);
  p.rect(x - r * 1.14, y - r * 0.64, r * 2.28, r * 0.34);
  if (!broken) p.rect(x - r * 1.34, y - h, r * 2.68, r * 0.74);
  return p;
}

/** A column's drum lying on the ground, its round end turned to the east. */
export function fallenDrum(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  r: number,
  seed: number,
) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + len * 0.35, y, len * 0.75, r * 0.3, 0, 0, Math.PI * 2);
    g.fill();
  });
  const x0 = x - len / 2,
    x1 = x + len / 2,
    cy = y - r;
  const body = () => {
    c.beginPath();
    c.moveTo(x1, cy - r);
    c.lineTo(x0, cy - r);
    c.ellipse(x0, cy, r * 0.4, r, 0, -Math.PI / 2, Math.PI / 2, true);
    c.lineTo(x1, cy + r);
    c.closePath();
  };
  body();
  c.fillStyle = css(VALE.stone);
  c.fill();
  body();
  grain(
    c,
    { x: x0 - r * 0.45, y: cy - r, w: len + r * 0.5, h: r * 2 },
    1.5,
    (tx, ty) => {
      const v = (ty - cy) / r;
      const f = (((Math.asin(Math.max(-1, Math.min(1, v))) * 4.4) % 1) + 1) % 1;
      let col = tone(VALE.stone, 0.16 - (v + 1) * 0.3);
      col = tone(col, (0.5 - f) * 0.26);
      col = tone(col, (fbm(tx / 26, ty / 20, seed, 3) - 0.5) * 0.4);
      if (v > 0.55 && fbm(tx / 30, ty / 18, seed + 3, 3) > 0.5)
        col = mix(col, VALE.moss, 0.55);
      return [...col, 255];
    },
  );
  body();
  ink(c, 2.4, 0.85);
  // The round end: the cut face, its socket.
  const end = (k: number) => {
    c.beginPath();
    c.ellipse(x1, cy, r * 0.4 * k, r * k, 0, 0, Math.PI * 2);
  };
  end(1);
  grain(
    c,
    { x: x1 - r * 0.4, y: cy - r, w: r * 0.8, h: r * 2 },
    1.5,
    (tx, ty) => {
      const ring = Math.hypot((tx - x1) / 0.4, ty - cy) / r;
      let col = tone(VALE.stoneShade, 0.1 - ring * 0.12);
      col = tone(col, (fbm(tx / 8, ty / 12, seed + 7, 3) - 0.5) * 0.5);
      return [...col, 255];
    },
  );
  end(1);
  ink(c, 2.4, 0.85);
  end(0.2);
  c.fillStyle = css(VALE.stoneDeep);
  c.fill();
}
