import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { gem } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import {
  CROWN,
  domeOf,
  isBehind,
  onDome,
  overDome,
  pastShell,
  byView,
  crest,
} from "./dome";

const JEWELS = ["#ff6f91", "#ffb703", "#6be3ff", "#b58bff", "#5fe0a0"] as const;
/** The ridge on its back: each peak's middle, half its width, its height. */
const RIDGE: Record<BodyView, readonly (readonly [number, number, number])[]> =
  {
    side: [
      [-20, 9, 12],
      [20, 9, 14],
      [-8, 11, 20],
      [8, 12, 25],
    ],
    front: [
      [-13, 9, 12],
      [13, 9, 12],
      [0, 12, 21],
    ],
    front3q: [
      [-13, 9, 12],
      [15, 9, 13],
      [2, 12, 22],
    ],
    back3q: [
      [-15, 9, 13],
      [13, 9, 12],
      [-2, 12, 22],
    ],
    back: [
      [-13, 9, 12],
      [13, 9, 12],
      [0, 12, 21],
    ],
  };
/** One peak of the ridge: rock below, a crest of glowing ice, (0, 0) its foot. */
const peak = (p: BodyPaint, i: number, w: number, h: number) => {
  const rock = mix(p.c.body, p.c.body2 ?? p.c.accent, 0.42);
  const d = `M${-w} 8Q${f(-w * 0.7)} ${f(-h * 0.36)} ${f(-w * 0.16)} ${f(-h + 1)}Q0 ${f(-h - 1.6)} ${f(w * 0.22)} ${f(-h + 1.6)}Q${f(w * 0.72)} ${f(-h * 0.36)} ${w} 8Z`;
  return form(
    p,
    `peak-${i}`,
    d,
    rock,
    fill(
      `M${f(w * 0.06)} ${f(-h - 2)}L${f(-w * 0.1)} ${f(-h * 0.4)}L${f(w * 0.16)} 8H${w + 2}V${f(-h - 2)}Z`,
      deep(p.c.body),
      0.45,
    ) +
      fill(
        `M${-w} ${f(-h - 3)}H${w}V${f(-h * 0.52)}L${f(w * 0.3)} ${f(-h * 0.42)}L${f(w * 0.08)} ${f(-h * 0.6)}L${f(-w * 0.14)} ${f(-h * 0.36)}L${f(-w * 0.34)} ${f(-h * 0.56)}L${-w} ${f(-h * 0.4)}Z`,
        p.c.accent,
      ) +
      stroke(
        `M${f(-w * 0.2)} ${f(-h * 0.84)}L${f(-w * 0.36)} ${f(-h * 0.6)}`,
        "#fff",
        1.5,
      ),
    { w: 1.9 },
  );
};
const ridge = (p: BodyPaint, view: BodyView) =>
  RIDGE[view].map(([x, w, h], i) => put(peak(p, i, w, h), x, 6)).join("");
/** Its two horns, branched like coral, as each view shows them. */
const HORNS: Partial<
  Record<BodyView, readonly (readonly [number, number, number])[]>
> = {
  front: [
    [-11, -1, -1],
    [11, -1, 1],
  ],
  front3q: [
    [-9.6, -1, -0.88],
    [11, -1, 1],
  ],
  side: [[5, 0, 1]],
  back3q: [
    [-10, 0, -1],
    [10, 0, 0.88],
  ],
  back: [
    [-11, 0, -1],
    [11, 0, 1],
  ],
};
const horn = (p: BodyPaint) => {
  const d =
    "M0 5C1 -4 3 -10 10 -17M3.4 -7C8 -8 11 -8 14 -10.6M1 -1C4 -1.4 6 -1.6 8.4 -3";
  return (
    stroke(d, p.line, 6.6) +
    stroke(d, p.c.trim, 3.8) +
    stroke("M-0.6 2C0.6 -5 3 -10 8.6 -15.6", lit(p.c.trim, 0.8), 1.2)
  );
};
const horns = (p: BodyPaint, view: BodyView) =>
  HORNS[view]!.map(([x, y, sx]) => put(horn(p), x, y, { sx, sy: 1 })).join("");
/** A dragon's whiskers, from beside its nose. */
const WHISKERS: Partial<Record<BodyView, string>> = {
  front: "M39 75.6C32 74 28 78 25.6 84M61 75.6C68 74 72 78 74.4 84",
  front3q: "M37.6 76C44 74 48 78 51 84M22 75.6C17 74.6 14 79 13.6 84",
  side: "M14.4 66.6C18 67 20 72 25 77",
};
/** The reef on its shell: where each jewel is set, how big, which. */
const REEF = [
  [23, 60, 3.2, 0],
  [31, 50, 3.8, 2],
  [35, 63, 3, 4],
  [67, 50, 3.8, 1],
  [77, 60, 3.2, 3],
  [65, 64, 3, 0],
  [43, 42, 2.8, 1],
  [58, 41, 2.8, 4],
] as const;
/** The waterfall of light down its back. */
const falls = (p: BodyPaint) =>
  fill(
    "M-6.6 -19Q0 -22 6.6 -19C7 -6 8 6 10.6 17Q0 21 -10.6 17C-8 6 -7 -6 -6.6 -19Z",
    p.c.accent,
  ) +
  stroke(
    "M-3.6 -17C-4 -4 -5 6 -6.4 15M0.4 -18V16M4 -17C4.4 -4 5 6 6.6 14.6",
    "#ffffff",
    1.7,
    0.9,
  ) +
  stroke(
    "M-6.6 -19C-7 -6 -8 6 -10.6 17M6.6 -19C7 -6 8 6 10.6 17",
    p.line,
    1.7,
  ) +
  (
    [
      [-9.4, 17, 4],
      [9.4, 17, 4],
      [-3.4, 19, 4.6],
      [4, 19, 4.6],
    ] as const
  )
    .map(([x, y, r]) => oval(x, y, r, r * 0.74, "#f4ffff"))
    .join("");

/** Ancient Leviathan: an old island of a turtle, a dragon's horns and whiskers. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const sea = p.c.body2 ?? p.c.accent;
  const cliff = mix(p.c.body, sea, 0.24);
  const moss =
    "M8 18H92V42Q86 50 80 43Q75 37 69 44Q62 51 56 41Q50 34 44 41Q38 51 31 44Q25 37 20 43Q14 50 8 42Z";
  const whiskers = WHISKERS[view];
  return {
    body: {
      shell: {
        dome: cliff,
        smooth: true,
        on: overDome(
          view,
          stroke(
            "M22 50L28 58L24 70M42 48L38 58L46 66L42 78M58 48L64 58L56 68L60 78M80 50L72 58L78 70M28 58L38 58M64 58L72 58",
            deep(p.c.body),
            2.2,
            0.8,
          ) +
            fill(moss, sea) +
            stroke(
              "M20 41Q25 35.4 31 42Q38 48.6 44 39.4M56 39.4Q62 48.6 69 42Q75 35.4 80 41",
              lit(sea, 0.8),
              1.6,
              0.8,
            ) +
            REEF.map(([a, b, r, c]) => put(gem(p, r, JEWELS[c]), a, b)).join(
              "",
            ),
        ),
        rim: lit(sea, 0.3),
        onRim: stroke(
          `M${f(x - 40)} 74Q${f(x - 30)} 78 ${f(x - 20)} 76.6T${x} 78.6T${f(x + 20)} 76.6T${f(x + 40)} 73`,
          "#f4ffff",
          2,
          0.9,
        ),
      },
    },
    behind: {
      ...(at && {
        head: put(horns(p, view), at.x, at.y + 2, { sx: at.k }),
      }),
    },
    // From behind its head is the farthest: the ridge stands before it.
    back: pastShell(view, horns(p, view)).body,
    top: put(ridge(p, view), x, top),
    topUnder: "body",
    on: {
      body: isBehind(view) ? onDome(view, falls(p), 50, 53) : "",
      ...(whiskers && {
        head: stroke(whiskers, p.line, 3.8) + stroke(whiskers, p.c.trim, 1.9),
      }),
    },
  };
};
export const leviathan: SkinLook = { draw, pivot: byView(crest) };
