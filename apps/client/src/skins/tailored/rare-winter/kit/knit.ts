import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import type { Fabric } from "../../fabric";

/** Knitting, close up: a rolled edge, ribs, plain rows and a basket stitch. */
const n = (v: number) => +v.toFixed(1);

/** A round knitted edge (a collar, a cuff, a hem), its ribs across it. */
export const knitRoll = (
  d: string,
  cloth: Fabric,
  ink: string,
  wide: number,
  [rib, gap]: readonly [rib: number, gap: number] = [1.3, 3],
) =>
  line(d, ink, wide + 3.8) +
  line(d, cloth.base, wide) +
  `<g transform="translate(0 ${n(wide * 0.28)})">${line(d, cloth.deep, wide * 0.36, 0.45)}</g>` +
  `<path d="${d}" fill="none" stroke="${cloth.deep}" stroke-width="${n(wide - 0.4)}" stroke-linecap="butt" stroke-dasharray="${rib} ${gap}" opacity=".6"/>` +
  `<g transform="translate(0 ${n(-wide * 0.24)})">${line(d, cloth.light, wide * 0.2, 0.75)}</g>`;

/** Thick ribs down a cloth: a hollow, and the lit ridge beside it. */
export const ribsDown = (
  on: Drape,
  { deep, light }: Fabric,
  [from, to]: readonly [number, number],
  count: number,
) => {
  const runs = (by: number) =>
    Array.from({ length: count }, (_, i) =>
      smooth(on.down(-0.94 + (i * 1.88) / (count - 1) + by, from, to), false),
    ).join("");
  return (
    line(runs(0), deep, 1.8, 0.6) + line(runs(0.88 / count), light, 1.5, 0.55)
  );
};

/** Plain knitting: rows of small stitches, each a V. */
export const plainKnit = (
  on: Drape,
  { deep }: Fabric,
  rows: readonly number[],
  across = 15,
) => {
  const stitch = (u: number, v: number) => {
    const { x, y, narrow } = on.spot(u, v),
      half = 1.7 * narrow;
    return `M${n(x - half)} ${n(y - 1.6)}L${n(x)} ${n(y + 1)}L${n(x + half)} ${n(y - 1.6)}`;
  };
  return line(
    rows
      .flatMap((v) =>
        Array.from({ length: across }, (_, i) =>
          stitch(-0.92 + (i * 1.84) / (across - 1), v),
        ),
      )
      .join(""),
    deep,
    1.05,
    0.5,
  );
};

/** A basket stitch: blocks of ribs, one upright, the next one lying. */
export const basketKnit = (
  on: Drape,
  { deep, light }: Fabric,
  [from, to]: readonly [number, number],
  { across = 9, down = 5 }: { across?: number; down?: number } = {},
) => {
  const wide = 1.96 / across,
    tall = (to - from) / down;
  const at = (u: number, v: number): Pt => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
    return [n(x), n(y)];
  };
  const stroke = (a: Pt, b: Pt) => `M${a.join(" ")}L${b.join(" ")}`;
  const block = (col: number, row: number) => {
    const u = -0.98 + col * wide,
      v = from + row * tall;
    return [0.2, 0.5, 0.8]
      .map((t) =>
        (col + row) % 2
          ? stroke(
              at(u + wide * t, v + tall * 0.12),
              at(u + wide * t, v + tall * 0.88),
            )
          : stroke(
              at(u + wide * 0.1, v + tall * t),
              at(u + wide * 0.9, v + tall * t),
            ),
      )
      .join("");
  };
  const all = Array.from({ length: down }, (_, row) =>
    Array.from({ length: across }, (_, col) => block(col, row)).join(""),
  ).join("");
  return (
    line(all, deep, 1.5, 0.5) +
    `<g transform="translate(-.8 -.8)">${line(all, light, 1, 0.9)}</g>`
  );
};
