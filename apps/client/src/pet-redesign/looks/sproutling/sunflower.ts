import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { HEAD_X, NEAR_ARM } from "../../sproutling-place";
import { put } from "../around";
import { all, circlet } from "../circlet";
import type { LookDraw, SkinLook } from "../look";

const RAD = Math.PI / 180;
/** The flower as a view shows it: an oval its petals grow from, one they reach. */
interface Flower {
  root: { x: number; y?: number; rx: number };
  tip: { x: number; rx: number };
  /** Which way the petals at 0 degrees lie; from the back it is mirrored. */
  dir: 1 | -1;
  /** Petals from this cosine on lie over its body, the others behind it. */
  near: number;
}
const FLOWER: Record<BodyView, Flower> = {
  front: { root: { x: 50, rx: 22 }, tip: { x: 50, rx: 40 }, dir: 1, near: 2 },
  front3q: {
    ...{ root: { x: 48, rx: 16.4 }, tip: { x: 57, rx: 30 } },
    ...{ dir: 1, near: 0.2 },
  },
  // A mane in profile: up, back and down round its cheek.
  side: {
    ...{ root: { x: 35, y: 65, rx: 15 }, tip: { x: 43, rx: 31 } },
    ...{ dir: 1, near: -0.3 },
  },
  back3q: {
    ...{ root: { x: 47, rx: 16 }, tip: { x: 52, rx: 35 } },
    ...{ dir: -1, near: 0.2 },
  },
  back: { root: { x: 50, rx: 22 }, tip: { x: 50, rx: 40 }, dir: -1, near: 2 },
};
/** Its two rings of petals: the back one longer and darker. */
const RINGS = [
  { first: -30, n: 15, long: 1, wide: 5.6, dark: true },
  { first: -38, n: 16, long: 0.9, wide: 5.4, dark: false },
];
const STEP = 17.2;
/** Its petals, those over its body (`near`) or behind it. */
function petals(p: BodyPaint, view: BodyView, near: boolean) {
  const { root, tip, dir, near: from } = FLOWER[view];
  const behind = view === "back" || view === "back3q";
  const rings = behind ? [...RINGS].reverse() : RINGS;
  return rings
    .flatMap(({ first, n, long, wide, dark }) => {
      const base = dark ? (p.c.body2 ?? deep(p.c.body)) : p.c.body;
      const c = behind ? mix(base, deep(base), 0.35) : base;
      return Array.from({ length: n }, (_, i) => (first + i * STEP) * RAD)
        .filter((a) => Math.cos(a) >= from === near)
        .map((a) => {
          const [cos, sin] = [Math.cos(a) * dir, Math.sin(a)];
          const x = root.x + root.rx * cos,
            y = (root.y ?? 62) - 20.9 * sin;
          const dx = tip.x + tip.rx * long * cos - x,
            dy = 62 - 38 * long * (sin < 0 ? 0.92 : 1) * sin - y;
          const l = Math.hypot(dx, dy);
          const w = 1.5 * wide * Math.min(1, l / 14);
          const d = `M0 0Q${f(-w)} ${f(-l / 2)} 0 ${f(-l)}Q${f(w)} ${f(-l / 2)} 0 0Z`;
          return put(
            fill(d, lit(c, dark ? 0.05 : 0.2)) +
              stroke(`M0 ${f(-l * 0.3)}V${f(-l * 0.8)}`, deep(c), 1.1, 0.6) +
              stroke(d, p.line, 1.6),
            x,
            y,
            { turn: Math.atan2(dx, -dy) / RAD },
          );
        });
    })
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
    behind: {
      body:
        // In profile the near half hides the far one.
        (view === "side" ? "" : petals(p, view, false)) + (behind ? "" : wrap),
    },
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
