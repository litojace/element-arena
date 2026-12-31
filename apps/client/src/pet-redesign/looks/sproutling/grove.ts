import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { HEAD_X } from "../../sproutling-place";
import { cloud, put, spotOn } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { onBody, scatter } from "./wrap";

const BARK = "#93683f";
const GLOW = "#ffe27a";
/** The bark's furrows, down its coat. */
function bark(p: BodyPaint, view: BodyView) {
  const at = onBody(view);
  const line = (lon: number, k: number) =>
    [66, 40, 14, -12, -38, -64]
      .map((lat, i) => {
        const s = at(lon + ((i + k) % 2 ? 5 : -5), lat);
        return s.z < 0.1 ? "" : `${s.x} ${s.y}`;
      })
      .filter(Boolean)
      .join("L");
  const furrows = Array.from({ length: 15 }, (_, i) => line(i * 24 + 12, i))
    .filter((d) => d.includes("L"))
    .map((d) => `M${d}`)
    .join("");
  return (
    `<rect x="16" y="34" width="66" height="56" fill="${BARK}"/>` +
    stroke(furrows, deep(BARK), 1.9, 0.7) +
    // A knot, and moss down from its crown.
    scatter(
      view,
      [
        [112, 6],
        [-118, -12],
      ],
      () =>
        oval(0, 0, 5, 6.4, deep(BARK), 0.8) +
        oval(0, 0.4, 3.2, 4.4, mix(deep(BARK), p.line, 0.6)) +
        stroke("M-5.6 -4Q0 -10 5.6 -4", lit(BARK, 0.4), 1.2, 0.8),
    ) +
    scatter(
      view,
      [
        [20, 58],
        [64, 50],
        [100, 46],
        [150, 52],
        [-160, 46],
        [-110, 52],
        [-60, 48],
        [-20, 60],
        [130, -44],
        [-140, -46],
        [70, -40],
      ],
      (i) =>
        oval(0, 0, 8.4 - (i % 3), 4.4 + (i % 2), p.c.body) +
        oval(-1.4, -1, 4, 1.8, p.c.body2 ?? p.c.accent, 0.55),
    )
  );
}
/** Roots for a foot: three toes gripping the ground, (0, 0) its middle. */
const root = (p: BodyPaint) => {
  const d =
    "M-5 -8C-6 -4 -10.4 -1.6 -11 2.4C-9 4.4 -6.6 2 -4.8 1.4C-5 4.6 -1 5.4 0.4 2C1.6 5.2 5 4.6 5 1.4C7 2 9.4 4.2 11 2.2C10.4 -1.6 6 -4 5 -8Z";
  return (
    fill(d, BARK) +
    fill(
      "M1 -8H5C6 -4 10.4 -1.6 11 2.2C9.4 4.2 7 2 5 1.4C5 4 3 5 1.6 3.4Z",
      deep(BARK),
      0.5,
    ) +
    stroke("M-3 -5C-3.4 -2.4 -5 -0.6 -7.4 0.8", lit(BARK, 0.5), 1.2, 0.9) +
    stroke(d, p.line, 1.7)
  );
};
/** The leaves of its crown: a thousand years of them, (0, 0) at its foot. */
const FAR = [
  [-21, -11, 9.6],
  [21, -11, 9.6],
  [-13, -24, 11],
  [14, -24, 11],
  [0, -31, 11.6],
  [0, -14, 15],
] as const;
/** Gold fruit in it: round it, up it. */
const FRUIT = [
  [16, 4],
  [-46, 24],
  [70, 30],
  [104, 2],
  [-100, 6],
  [150, 22],
  [-158, 0],
  [20, 52],
] as const;
/** A vine hanging from it on (0, 0). */
const vine = (p: BodyPaint, l: number) => {
  const d = `M0 0Q2.4 ${f(l * 0.5)} 0 ${l}`;
  const leaf = (y: number, dir: 1 | -1) =>
    put(
      `<path d="M0 0Q3.6 -3.4 7 0.6Q3.4 3.6 0 0Z" fill="${p.c.body2 ?? p.c.accent}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>`,
      0.8,
      y,
      { sx: dir, sy: 1, turn: 0 },
    );
  return (
    stroke(d, p.line, 2.8) +
    stroke(d, p.c.body, 1.3) +
    leaf(l * 0.36, 1) +
    leaf(l * 0.6, -1) +
    leaf(l * 0.86, 1)
  );
};
function crown(p: BodyPaint, view: BodyView) {
  const c = p.c.body;
  const pale = p.c.body2 ?? lit(c, 0.5);
  const at = spotOn(view, { x: 0, y: -17, rx: 27, ry: 15, tip: 2 });
  return (
    // (Turned, the one at its brow is short: clear of its eyes.)
    put(vine(p, view === "front3q" || view === "side" ? 7 : 17), -26, -4) +
    put(vine(p, 13), 25, -4) +
    cloud(FAR, p.line, deep(c), 2) +
    [
      [-21, -13, 8],
      [20, -13, 8],
      [-13, -26, 9.4],
      [13, -26, 9.4],
      [0, -33, 9.6],
      [-6, -16, 9.6],
      [8, -14, 9],
    ]
      .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.84, c))
      .join("") +
    [
      [-15, -30, 5.4],
      [-1, -37, 6],
      [-23, -16, 4.4],
      [10, -29, 5],
      [-7, -20, 5],
      [18, -17, 4],
    ]
      .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.62, pale, 0.85, -16))
      .join("") +
    stroke(
      "M-13 -9q3 3 6 0M4 -6q3 3 6 0M12 -21q3 3 6 0M-24 -7q2.6 2.6 5 0M-3 -25q3 3 6 0",
      deep(c),
      1.5,
      0.9,
    ) +
    FRUIT.map(([lon, lat]) => {
      const s = at(lon, lat);
      return s.z < 0.2
        ? ""
        : `<circle cx="${s.x}" cy="${s.y}" r="2.7" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.2"/>` +
            oval(s.x - 0.8, s.y - 0.9, 0.9, 0.7, "#ffffff", 0.95);
    }).join("")
  );
}
/** A small shrine somebody left on its back, a light in it: (0, 0) its middle. */
function shrine(p: BodyPaint) {
  const wood = "#c98a52";
  const roof =
    "M-15.6 -4.4C-10 -6.4 -5 -11 0 -16.6C5 -11 10 -6.4 15.6 -4.4C14 -1.6 8 -2 0 -2C-8 -2 -14 -1.6 -15.6 -4.4Z";
  return (
    // Its ledge: a shelf of fungus.
    form(
      p,
      "ledge",
      "M-14 11.6Q0 7.6 14 11.6Q12 17.4 0 17.6Q-12 17.4 -14 11.6Z",
      "#f0c98a",
      fill("M-14 14Q0 18 14 14V20H-14Z", "#c98f52", 0.7),
      { w: 1.6 },
    ) +
    form(
      p,
      "house",
      "M-10 -4H10V12Q0 13.6 -10 12Z",
      wood,
      fill("M4 -5H12V14H4Z", deep(wood), 0.5) +
        stroke("M-7.4 -3V13M7.4 -3V13", deep(wood), 1.2, 0.8),
      { w: 1.6 },
    ) +
    `<path d="M-4.8 10.6V3Q-4.8 -1.4 0 -1.4Q4.8 -1.4 4.8 3V10.6Z" fill="${GLOW}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    oval(0, 6, 2.6, 3.6, "#fffbe0") +
    stroke("M0 -1V10.6M-4.6 5H4.6", p.line, 1) +
    form(
      p,
      "roof",
      roof,
      p.c.body,
      fill("M-16 -4C-10 -6 -5 -11 0 -16.6L-3 -4Z", p.c.body2 ?? p.c.body, 0.7) +
        stroke(
          "M-9 -3L-6 -8M-2 -3L-0.6 -12M5 -3L4.6 -8M10 -3L9 -5.6",
          deep(p.c.body),
          1.1,
          0.8,
        ),
      { w: 1.7 },
    ) +
    `<circle cy="-17.4" r="2" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.2"/>`
  );
}
const SHRINE: Record<BodyView, { x: number; y: number; sx: number } | null> = {
  front: null,
  front3q: { x: 74, y: 62, sx: 0.55 },
  side: { x: 75, y: 63, sx: 0.72 },
  back3q: { x: 60, y: 65, sx: 0.9 },
  back: { x: 50, y: 65, sx: 1.06 },
};

/** Ancient Grove: an old tree with a shrine at its back, gold fruit in its crown. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const at = SHRINE[view];
  const house = at ? put(shrine(p), at.x, at.y, { sx: at.sx, sy: 1.06 }) : "";
  const x = HEAD_X[view];
  const feet: Record<BodyView, readonly [number, number]> = {
    front: [41, 59],
    front3q: [39, 54],
    side: [43, 57],
    back3q: [41, 55.4],
    back: [41, 59],
  };
  return {
    body: { marks: bark(p, view), tail: "" },
    instead: {
      top: "",
      footL: put(root(p), feet[view][0], 86.6),
      footR: put(root(p), feet[view][1], 86.6),
    },
    ...(behind ? { on: { body: house } } : { behind: { body: house } }),
    top: put(crown(p, view), x, 42),
  };
};
const foot = (view: BodyView) => [HEAD_X[view], 42] as const;
export const grove: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
