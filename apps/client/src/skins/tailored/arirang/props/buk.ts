import { flat, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A soribuk, the drummer's barrel drum that answers a pansori singer: a short
 * round barrel of pine staves between two skins, tacked on with a row of brass
 * studs, and a ring to carry it by.
 */
const HIDE = { lit: "#fffaf0", base: "#f2dfbb", deep: "#b88f5d" },
  STAVE = { lit: "#f08a5a", base: "#b83a28", deep: "#5d1518" },
  BRASS = { lit: "#fff1b0", base: "#e6ac3a", deep: "#8a560f" };
const n = (v: number) => +v.toFixed(1);
const oval = (x: number, y: number, rx: number, ry: number) =>
  `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x - rx)} ${n(y)}Z`;
export interface Buk {
  at: Pt;
  r: number;
}
const studs = (points: readonly Pt[]) =>
  points
    .map(
      ([x, y]) =>
        flat(oval(x, y, 1.5, 1.5), BRASS.deep) +
        flat(oval(x - 0.2, y - 0.3, 1.1, 1.1), BRASS.base) +
        flat(oval(x - 0.4, y - 0.5, 0.45, 0.45), BRASS.lit),
    )
    .join("");
/** Its round face: the skin, and the barrel's rim round it. */
export function bukFace(k: Kit, { at: [x, y], r }: Buk) {
  const ring = Array.from({ length: 16 }, (_, i): Pt => {
    const a = (i * Math.PI) / 8;
    return [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86];
  });
  return (
    k.form(
      oval(x, y, r, r),
      k.linear(
        "rim",
        [x - r, y - r, x + r, y + r],
        [
          [0, STAVE.lit],
          [0.4, STAVE.base],
          [1, STAVE.deep],
        ],
      ),
      "",
    ) +
    path(
      oval(x, y, r * 0.93, r * 0.93),
      k.radial(
        "skin",
        [x - r * 0.3, y - r * 0.4, r * 1.5],
        [
          [0, HIDE.lit],
          [0.5, HIDE.base],
          [1, HIDE.deep],
        ],
      ),
      ' stroke-width="1"',
    ) +
    studs(ring) +
    line(oval(x, y, r * 0.68, r * 0.68), HIDE.deep, 0.9, 0.6) +
    // Worn darker where the palm and the stick fall.
    flat(oval(x, y + r * 0.04, r * 0.34, r * 0.34), HIDE.deep, 0.35)
  );
}
/** From its side: staves between the two skins, folded over and tacked. */
export function bukSide(k: Kit, { at: [x, y], r }: Buk) {
  const half = r * 0.5,
    belly = r * 0.12;
  const barrel = `M${n(x - half)} ${n(y - r * 0.92)}Q${x} ${n(y - r - belly)} ${n(x + half)} ${n(y - r * 0.92)}V${n(y + r * 0.92)}Q${x} ${n(y + r + belly)} ${n(x - half)} ${n(y + r * 0.92)}Z`;
  const skin = (way: 1 | -1) => {
    const [a, b] = [x + half * way, x + half * 0.5 * way];
    return `M${n(a)} ${n(y - r * 0.92)}Q${n(a + way * r * 0.12)} ${y} ${n(a)} ${n(y + r * 0.92)}L${n(b)} ${n(y + r)}V${n(y - r)}Z`;
  };
  const tacks = (way: 1 | -1) =>
    [-0.78, -0.46, -0.15, 0.15, 0.46, 0.78].map((t): Pt => [
      x + half * 0.66 * way,
      y + r * t,
    ]);
  const hide = (name: string, way: 1 | -1) =>
    path(
      skin(way),
      k.linear(
        name,
        [0, y - r, 0, y + r],
        [
          [0, HIDE.lit],
          [0.5, HIDE.base],
          [1, HIDE.deep],
        ],
      ),
      ' stroke-width="1.2"',
    );
  return (
    k.form(
      barrel,
      k.linear(
        "staves",
        [0, y - r, 0, y + r],
        [
          [0, STAVE.base],
          [0.24, STAVE.lit],
          [0.5, STAVE.base],
          [1, STAVE.deep],
        ],
      ),
      line(
        [-0.6, -0.25, 0.1, 0.45, 0.75]
          .map((t) => `M${n(x - half)} ${n(y + r * t)}H${n(x + half)}`)
          .join(""),
        STAVE.deep,
        1,
        0.7,
      ),
    ) +
    hide("skinA", -1) +
    hide("skinB", 1) +
    studs([...tacks(-1), ...tacks(1)])
  );
}
