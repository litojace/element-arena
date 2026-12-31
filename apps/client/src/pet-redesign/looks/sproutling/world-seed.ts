import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { HEAD_X } from "../../sproutling-place";
import { put, spotOn } from "../around";
import { star } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import { cloud, scatter } from "./wrap";

/** The first map: lands glowing on the dark of its coat. */
const LANDS = [
  "M-9 -4C-6 -9 1 -8 4 -10C9 -9 10 -4 7 -1C9 3 4 5 2 9C-1 12 -5 8 -4 4C-8 3 -11 0 -9 -4Z",
  "M-6 -8C-1 -11 6 -8 6 -3C9 0 6 5 3 6C1 11 -4 10 -5 5C-9 3 -9 -4 -6 -8Z",
  "M-10 0C-8 -5 -2 -4 1 -6C6 -7 11 -3 9 1C6 5 0 3 -3 5C-7 6 -11 4 -10 0Z",
];
const WHERE = [
  [180, 18, 0],
  [138, -20, 20],
  [-134, -14, -14],
  [96, 22, 8],
  [-88, 20, -10],
  [-172, -40, 90],
  [56, 52, 30],
  [-44, 56, 0],
  [82, -34, 0],
  [-74, -36, 40],
] as const;
const lands = (p: BodyPaint, view: BodyView) => {
  const glow = p.c.accent;
  return (
    scatter(
      view,
      WHERE,
      (i) => {
        const d = LANDS[i % 3]!;
        return (
          stroke(d, glow, 3.4, 0.3) +
          fill(d, p.c.body2 ?? glow) +
          fill(d, lit(glow, 0.5), 0.35) +
          stroke(d, lit(glow, 0.5), 1)
        );
      },
      0.1,
    ) +
    // Cities of stars between them.
    scatter(
      view,
      [
        [160, 42],
        [-158, 46],
        [158, -6],
        [-160, 2],
        [116, 0],
        [-112, 6],
        [120, 48],
        [-104, 50],
        [30, 62],
        [-70, 2],
        [74, 6],
      ],
      (i) => star(i % 2 ? 1.6 : 2.2, p.c.trim),
    )
  );
};
/** The seed split open on its head: its two halves, a green world between. */
function husk(p: BodyPaint) {
  const c = mix(p.c.body, "#2a1470", 0.45);
  const half = (dir: 1 | -1) =>
    put(
      form(
        p,
        `husk${dir}`,
        "M0 5.4C9 6.4 21 3 24.4 -12.4C17.4 -11.6 11.6 -7 9 -1.6C6 0 2 0.6 0 0.6Z",
        c,
        fill(
          "M24.4 -12.4C17.4 -11.6 11.6 -7 9 -1.6L13 0C15 -5 19 -9 24.4 -12.4Z",
          lit(p.c.body, 0.5),
        ) +
          stroke("M4 3.4C12 3.6 18 0 20.6 -5.6", lit(p.c.body, 0.35), 1.1, 0.8),
        { w: 1.8 },
      ),
      0,
      0,
      { sx: dir, sy: 1 },
    );
  return (
    form(
      p,
      "world",
      "M-13 3C-13 -10 13 -10 13 3Z",
      p.c.body2 ?? p.c.accent,
      oval(-4.6, -4, 4.4, 2.4, lit(p.c.accent, 0.65), 0.95, -14) +
        oval(7, -1.6, 4, 2, lit(p.c.accent, 0.45), 0.9, 20) +
        oval(8, 2, 8, 5, deep(p.c.body2 ?? p.c.accent), 0.4),
      { w: 1.7 },
    ) +
    half(-1) +
    half(1)
  );
}
const LEAVES = [
  [-16, -23, 9.4],
  [16, -23, 9.4],
  [-8.6, -33, 9.6],
  [8.6, -33, 9.6],
  [0, -39, 8.4],
  [0, -25, 12],
] as const;
/** The stars that grow in it: round it, up it, how big. */
const STARS = [
  [8, 2, 4],
  [-56, 14, 3.4],
  [66, 18, 3.6],
  [118, -6, 3.2],
  [-116, 0, 3.4],
  [176, 12, 4],
  [-20, 50, 3],
  [150, 56, 3],
] as const;
/** The first tree, an orbit of light round it, (0, 0) at its foot. */
function tree(p: BodyPaint, view: BodyView) {
  const c = p.c.accent;
  const trunk =
    "M-5.4 1C-2.6 -2 -2.8 -8 -3 -17H3C2.8 -8 2.6 -2 5.4 1Q0 3 -5.4 1Z";
  const at = spotOn(view, { x: 0, y: -28, rx: 23, ry: 14, tip: 2 });
  const orbit = (near: 0 | 1) => {
    const d = `M-28 -24A28 6.6 0 0 ${near ? 0 : 1} 28 -24`;
    return (
      stroke(d, p.line, 4) +
      stroke(d, p.c.trim, 2.2) +
      stroke(d, "#ffffff", 0.8, 0.8)
    );
  };
  return (
    fill(trunk, "#8a5a86") +
    fill("M0.6 -17H3C2.8 -8 2.6 -2 5.4 1Q3 2.4 0.6 2.2Z", "#5c3a66", 0.8) +
    stroke(trunk, p.line, 1.7) +
    put(orbit(0), 0, 0, { turn: -7 }) +
    cloud(LEAVES, p.line, mix(c, p.c.body2 ?? c, 0.75), 1.9) +
    [
      [-16, -25, 7.6],
      [15, -25, 7.6],
      [-8.6, -35, 8],
      [8, -35, 8],
      [0, -41, 6.8],
      [0, -27, 9.6],
    ]
      .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.82, c))
      .join("") +
    [
      [-11, -38, 4.4],
      [-1, -44, 4.4],
      [-18, -28, 3.6],
      [6, -36, 3.6],
      [-4, -29, 4],
    ]
      .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.56, "#ffffff", 0.6, -16))
      .join("") +
    put(orbit(1), 0, 0, { turn: -7 }) +
    STARS.map(([lon, lat, r]) => {
      const s = at(lon, lat);
      return s.z < 0.15
        ? ""
        : put(
            star(r + 1.3, p.line) +
              star(r, p.c.trim) +
              oval(-0.6, -0.6, r * 0.22, r * 0.2, "#fff"),
            s.x,
            s.y,
          );
    }).join("")
  );
}

/** World Seed: a seed split on a green world, stars growing on its tree. */
const draw: LookDraw = (p, view) => {
  const x = HEAD_X[view];
  return {
    body: { marks: lands(p, view) },
    instead: { top: "" },
    on: {
      body: put(husk(p), x, 38.6, { sx: view === "side" ? 0.9 : 1, sy: 1 }),
    },
    top: put(tree(p, view), x, f(34)),
    ...(view === "back" || view === "back3q"
      ? {}
      : { topUnder: "body" as const }),
  };
};
const foot = (view: BodyView) => [HEAD_X[view], 34] as const;
export const worldSeed: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
