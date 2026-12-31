/**
 * A thing in the film's own hand from any side: ink round it, a thinner line
 * between its parts, flat color, one shade, one light from above. As plain
 * pixels: thing-art.ts makes a canvas of them.
 */
import { dot, unit, type Spot } from "./mesh";
import { linesOf } from "./lines";
import { rasterOf, type SeenThing } from "./raster";
import type { Look, Mark, Thing } from "./thing";
import { seenIn, trueShares, type View } from "./view";

export interface Pixels {
  /** Red, green, blue and how solid, 0 to 255, row by row. */
  data: Uint8ClampedArray<ArrayBuffer>;
  wide: number;
  tall: number;
  /** Where that is in cm, the thing's own middle at (0, 0). */
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Toward the lamps: above us, a little to the left and before it. */
const LIGHT = unit([-0.42, -0.74, 0.52]);
/** Points to a pixel each way, for smooth edges. */
const FINER = 3;
/** As much as the pen covers past what it draws round, in cm. */
const MARGIN = 2;

type Color = readonly [number, number, number];
const colors = new Map<string, Color>();
function rgb(hex: string): Color {
  let color = colors.get(hex);
  if (!color) {
    if (!/^#[0-9a-f]{6}$/i.test(hex))
      throw new Error(`Not a color of six letters: "${hex}"`);
    color = [1, 3, 5].map((i) =>
      parseInt(hex.slice(i, i + 2), 16),
    ) as unknown as Color;
    colors.set(hex, color);
  }
  return color;
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mixed = (a: Color, b: Color, k: number): Color =>
  k <= 0
    ? a
    : k >= 1
      ? b
      : [
          a[0] + (b[0] - a[0]) * k,
          a[1] + (b[1] - a[1]) * k,
          a[2] + (b[2] - a[2]) * k,
        ];
/** How far a way it looks is from that bar. */
function offBar([x, y]: Spot, { from, to }: NonNullable<Look["gloss"]>) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]],
    k = clamp(
      ((x - from[0]) * dx + (y - from[1]) * dy) / (dx * dx + dy * dy || 1e-9),
    );
  return Math.hypot(x - from[0] - dx * k, y - from[1] - dy * k);
}
function lit(look: Look, way: Spot): Color {
  const { gloss } = look,
    plain = shaded(look, dot(way, LIGHT));
  return gloss && offBar(way, gloss) < gloss.wide / 2
    ? mixed(plain, rgb(gloss.color), gloss.much)
    : plain;
}
function shaded(look: Look, much: number): Color {
  const { shadeAt = 0.02, lightAt = 0.93, soft = 0.01 } = look,
    over = (edge: number) => clamp((much - edge) / (2 * soft) + 0.5),
    dark = mixed(rgb(look.shade), rgb(look.flat), over(shadeAt));
  return look.light ? mixed(dark, rgb(look.light), over(lightAt)) : dark;
}

/** Its lines, each only where its own place is the one that is seen. */
function layMark(
  color: Float32Array,
  { wide, tall, fine, x, y, near, piece }: SeenThing,
  { line, color: hex, wide: pen, much = 1 }: Mark,
  isOn: (piece: number) => boolean,
  size: number,
  view: View,
) {
  const see = seenIn(view),
    shares = trueShares(view),
    places = line.map((p) => see([p[0] * size, p[1] * size, p[2] * size])),
    half = (pen * size) / 2,
    covers = new Map<number, number>();
  for (let s = 1; s < places.length; s++) {
    const [a, b] = [places[s - 1], places[s]],
      [dx, dy] = [b[0] - a[0], b[1] - a[1]],
      long = dx * dx + dy * dy || 1e-9,
      from = (v: number, first: number) =>
        Math.max(0, Math.floor((v - half - first) * fine)),
      to = (v: number, first: number, most: number) =>
        Math.min(most - 1, Math.ceil((v + half - first) * fine));
    for (
      let j = from(Math.min(a[1], b[1]), y);
      j <= to(Math.max(a[1], b[1]), y, tall);
      j++
    )
      for (
        let i = from(Math.min(a[0], b[0]), x);
        i <= to(Math.max(a[0], b[0]), x, wide);
        i++
      ) {
        const n = j * wide + i;
        if (piece[n] < 0 || !isOn(piece[n])) continue;
        const [px, py] = [x + (i + 0.5) / fine, y + (j + 0.5) / fine],
          k = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / long),
          off = Math.hypot(px - a[0] - dx * k, py - a[1] - dy * k);
        if (off > half) continue;
        const [atA, atB] = shares([1 - k, k], [a[2], b[2]]);
        if (Math.abs(near[n] - atA * a[2] - atB * b[2]) > 1.2 + half) continue;
        covers.set(n, much);
      }
  }
  const ink = rgb(hex);
  for (const [n, k] of covers)
    for (const c of [0, 1, 2])
      color[3 * n + c] += (ink[c] - color[3 * n + c]) * k;
}

/** What its panes put over what is behind each of them: color and how much. */
function glazed(thing: Thing, view: View, seen: SeenThing) {
  const over = new Float32Array(4 * seen.piece.length);
  for (const pane of thing.pieces.filter(({ glass }) => glass)) {
    const it = rasterOf(
        thing,
        view,
        seen.fine,
        MARGIN,
        (piece) => piece === pane,
      ),
      color = colored(thing, it);
    for (let n = 0; n < it.piece.length; n++) {
      if (it.piece[n] < 0 || it.near[n] < seen.near[n]) continue;
      const spot: Spot = [
          it.spots[3 * n],
          it.spots[3 * n + 1],
          it.spots[3 * n + 2],
        ],
        { much: least = 0.15, glance = 0 } = pane.paints?.(spot) ?? pane.look,
        along = 1 - Math.abs(it.looks[3 * n + 2]),
        much = least + (1 - least) * glance * along * along,
        was = over[4 * n + 3],
        now = much + was * (1 - much);
      for (const c of [0, 1, 2])
        over[4 * n + c] =
          (color[3 * n + c] * much + over[4 * n + c] * was * (1 - much)) / now;
      over[4 * n + 3] = now;
    }
  }
  return over;
}
function colored(thing: Thing, seen: SeenThing): Float32Array {
  const { piece, looks, spots, inner } = seen,
    color = new Float32Array(3 * piece.length);
  for (let n = 0; n < piece.length; n++) {
    if (piece[n] < 0) continue;
    const it = thing.pieces[piece[n]],
      spot: Spot = [spots[3 * n], spots[3 * n + 1], spots[3 * n + 2]],
      look = it.paints?.(spot) ?? it.look,
      way: Spot = [looks[3 * n], looks[3 * n + 1], looks[3 * n + 2]];
    color.set(
      inner[n] && look.inside ? rgb(look.inside) : lit(look, way),
      3 * n,
    );
  }
  return color;
}

export function pixelsOf(thing: Thing, view: View, dense: number): Pixels {
  const { ink, pieces, marks = [], unit: size } = thing,
    seen = rasterOf(thing, view, dense * FINER, MARGIN, ({ glass }) => !glass),
    color = colored(thing, seen),
    glass = glazed(thing, view, seen);
  for (const mark of marks) {
    const isOn = (it: number) => !mark.on || pieces[it].name === mark.on;
    layMark(color, seen, mark, isOn, size, view);
  }
  const { round, inside, under, insideOf, roundOf } = linesOf(
      seen,
      pieces.map(({ name, body }) => body ?? name),
      pieces.map(({ fluffy }) => fluffy ?? false),
      pieces.map((it) => Boolean(it.pen)),
    ),
    pen = rgb(ink.color),
    pens = pieces.map((it) => (it.pen ? rgb(it.pen) : undefined)),
    penOf = (it: number) => (it < 0 ? undefined : pens[it]) ?? pen,
    halfOf = (wide: number) => (wide * size * seen.fine) / 2,
    [outer, inner] = [halfOf(ink.wide), halfOf(ink.inner ?? ink.wide)];
  const wide = Math.floor(seen.wide / FINER),
    tall = Math.floor(seen.tall / FINER),
    data = new Uint8ClampedArray(4 * wide * tall);
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < wide; i++) {
      const sum = [0, 0, 0, 0];
      for (let q = 0; q < FINER * FINER; q++) {
        const n =
            (j * FINER + Math.floor(q / FINER)) * seen.wide +
            i * FINER +
            (q % FINER),
          there = seen.piece[n] >= 0,
          thin = there && pieces[seen.piece[n]].thin,
          lines = thin
            ? clamp(inner - under[n] + 0.5)
            : Math.max(
                clamp(outer - round[n] + 0.5),
                there ? clamp(inner - inside[n] + 0.5) : 0,
              ),
          solid = there ? 1 : lines;
        const around = clamp(outer - round[n] + 0.5),
          /** Within the thing it is the nearer of its two sides'. */
          line = penOf(around < lines ? insideOf[n] : roundOf[n]),
          pane = glass[4 * n + 3],
          whole = pane + solid * (1 - pane);
        if (!whole) continue;
        for (const c of [0, 1, 2]) {
          const own = there ? color[3 * n + c] : line[c],
            under = own + (line[c] - own) * lines;
          sum[c] += glass[4 * n + c] * pane + under * solid * (1 - pane);
        }
        sum[3] += whole;
      }
      if (!sum[3]) continue;
      const at = 4 * (j * wide + i);
      for (const c of [0, 1, 2]) data[at + c] = sum[c] / sum[3];
      data[at + 3] = (255 * sum[3]) / (FINER * FINER);
    }
  return {
    ...{ data, wide, tall, x: seen.x, y: seen.y },
    ...{ w: wide / dense, h: tall / dense },
  };
}
