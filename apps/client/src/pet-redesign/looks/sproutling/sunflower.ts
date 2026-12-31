import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { HEAD_X, NEAR_ARM, TURN } from "../../sproutling-place";
import { put } from "../around";
import { all, circlet } from "../circlet";
import type { LookDraw, SkinLook } from "../look";

const RAD = Math.PI / 180;
/**
 * A place on the flower that frames its face, by the way round it (degrees,
 * 0 its left, 90 up), how far out and how far forward.
 */
const placed = (view: BodyView) => {
  const [s, c] = [Math.sin(TURN[view] * RAD), Math.cos(TURN[view] * RAD)];
  return (deg: number, out: number, fore: number) => {
    const u = out * Math.cos(deg * RAD),
      v = out * 0.95 * Math.sin(deg * RAD);
    return { x: 50 + u * c + fore * s, y: 62 - v, z: fore * c - u * s };
  };
};
/** Its two rings of petals: the back one longer and darker. */
const RINGS = [
  { first: -30, n: 15, step: 17.2, tip: 40, wide: 5.6, fore: 1, dark: true },
  { first: -38, n: 16, step: 17.2, tip: 36, wide: 5.4, fore: 4, dark: false },
];
/** Its petals, those over its body (`near`) or behind it. */
function petals(p: BodyPaint, view: BodyView, near: boolean) {
  const at = placed(view);
  const behind = view === "back" || view === "back3q";
  const rings = behind ? [...RINGS].reverse() : RINGS;
  return rings
    .flatMap(({ first, n, step, tip, wide, fore, dark }) =>
      Array.from({ length: n }, (_, i) => {
        const deg = first + i * step;
        const a = at(deg, 22, fore),
          // Swept back a little, as a mane is.
          b = at(deg, tip * (Math.sin(deg * RAD) < 0 ? 0.92 : 1), fore - 13);
        // Each lies a little open, so its face shows from the side too.
        const open = behind ? 0 : wide * 0.8;
        const l = at(deg + (wide * 57) / 30, 30, fore - 4 + open),
          r = at(deg - (wide * 57) / 30, 30, fore - 4 - open);
        const base = dark ? (p.c.body2 ?? deep(p.c.body)) : p.c.body;
        const c = behind ? mix(base, deep(base), 0.35) : base;
        const d = `M${f(a.x)} ${f(a.y)}Q${f(l.x * 1.5 - (a.x + b.x) / 4)} ${f(l.y * 1.5 - (a.y + b.y) / 4)} ${f(b.x)} ${f(b.y)}Q${f(r.x * 1.5 - (a.x + b.x) / 4)} ${f(r.y * 1.5 - (a.y + b.y) / 4)} ${f(a.x)} ${f(a.y)}Z`;
        return {
          near: a.z > 6,
          z: a.z,
          svg:
            fill(d, lit(c, dark ? 0.05 : 0.2)) +
            stroke(
              `M${f(a.x + (b.x - a.x) * 0.3)} ${f(a.y + (b.y - a.y) * 0.3)}L${f(a.x + (b.x - a.x) * 0.8)} ${f(a.y + (b.y - a.y) * 0.8)}`,
              deep(c),
              1.1,
              0.6,
            ) +
            stroke(d, p.line, 1.6),
        };
      }),
    )
    .filter((s) => s.near === near)
    .map((s) => s.svg)
    .join("");
}
/** The flower's disc round its face: rings of seeds. */
const DISC: Partial<
  Record<BodyView, readonly [number, number, number, number]>
> = {
  front: [50, 67.4, 24.4, 20],
  front3q: [40.4, 67.8, 23.4, 19.8],
  side: [32, 69, 19.6, 20],
};
function disc(p: BodyPaint, view: BodyView) {
  const at = DISC[view];
  if (!at) return "";
  const [x, y, rx, ry] = at;
  const seed = p.c.trim;
  const ringOf = (k: number, n: number, off: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + off) / n) * Math.PI * 2;
      return oval(
        x + rx * k * Math.cos(a),
        y + ry * k * Math.sin(a),
        1.3,
        1,
        lit(seed, 0.42),
      );
    }).join("");
  return (
    oval(x, y, rx, ry, seed) +
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${deep(seed)}" stroke-width="1.6"/>` +
    ringOf(0.93, 32, 0) +
    ringOf(0.83, 28, 0.5)
  );
}
/** A cape of leaves down its back, a gold clasp at its nape. */
interface Cape {
  x: number;
  y: number;
  /** Each leaf's turn from straight down, its length. */
  leaves: readonly (readonly [number, number])[];
}
const CAPE: Partial<Record<BodyView, Cape>> = {
  side: {
    x: 65,
    y: 47,
    leaves: [
      [-24, 40],
      [-10, 42],
      [-34, 32],
    ],
  },
  back3q: {
    x: 57,
    y: 46,
    leaves: [
      [36, 34],
      [-32, 34],
      [18, 41],
      [-15, 41],
      [2, 43],
    ],
  },
  back: {
    x: 50,
    y: 46,
    leaves: [
      [36, 36],
      [-36, 36],
      [18, 42],
      [-18, 42],
      [0, 43],
    ],
  },
};
function cape(p: BodyPaint, view: BodyView) {
  const at = CAPE[view];
  if (!at) return "";
  const clasp =
    view === "side"
      ? ""
      : `<circle cx="${at.x}" cy="${at.y + 1}" r="4.6" fill="${p.c.body2 ?? p.c.body}" stroke="${p.line}" stroke-width="1.6"/>` +
        oval(at.x - 1.2, at.y - 0.4, 1.6, 1.2, "#fff6cf");
  return (
    at.leaves
      .map(([turn, long]) =>
        put(
          leaf(p, 0, 0, {
            long,
            half: 9.4,
            up: -90,
            dir: 1,
            arch: 1.4,
            w: 1.7,
          }),
          at.x,
          at.y,
          { turn },
        ),
      )
      .join("") + clasp
  );
}
/** Its crown: gold, a seed on each point and a big one on its brow. */
function gold(p: BodyPaint, view: BodyView) {
  const c = mix(p.c.body2 ?? p.c.body, "#ffd23f", 0.45);
  const seed = (r: number) =>
    `<circle r="${r}" fill="${lit(p.c.accent, 0.35)}" stroke="${p.line}" stroke-width="1.2"/>`;
  const point = (h: number) => {
    const d = `M-6 1.4L0 ${-h}L6 1.4Z`;
    return (
      fill(d, c) +
      fill(`M0 ${-h}L-6 1.4H-0.6Z`, "#ffe07a", 0.9) +
      stroke(d, p.line, 1.6) +
      put(seed(2), 0, -h)
    );
  };
  return circlet(
    p,
    view,
    { color: "#ffe07a", rx: 14, y: 0, tip: 3.4, thick: 5 },
    [
      ...all([0, 90, 180, 270], point(13)),
      ...all([45, 135, 225, 315], point(10)),
      { lon: 0, svg: seed(2.7), flat: true },
    ],
  );
}

/** Sunflower Sovereign: the flower frames its face, a cape of leaves behind. */
const draw: LookDraw = (p, view) => {
  const { x, l, r } = CROWN[view];
  const behind = view === "back" || view === "back3q";
  const wrap = cape(p, view);
  const sprout = ([long, half]: readonly number[], dir: 1 | -1) =>
    leaf(p, x, 33, {
      long: long! * 0.84,
      half: half! * 0.94,
      up: 50,
      dir,
      arch: 5,
      w: 1.7,
    });
  return {
    body: { marks: disc(p, view) || " ", tail: "" },
    behind: { body: petals(p, view, false) + (behind ? "" : wrap) },
    on: { body: behind ? "" : petals(p, view, true) },
    ...(behind && {
      back: petals(p, view, true) + wrap,
      backOver: NEAR_ARM[view] ?? "body",
    }),
    instead: { top: "" },
    top: `${sprout(l, -1)}${sprout(r, 1)}${put(gold(p, view), HEAD_X[view], 42.4)}`,
  };
};
const foot = (view: BodyView) => [HEAD_X[view], 42] as const;
export const sunflower: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
