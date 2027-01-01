import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import { gem } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import { roundDome } from "./around-dome";
import {
  CROWN,
  domeOf,
  HAT_AT,
  isBehind,
  onDome,
  overDome,
  pastShell,
} from "./dome";

const GOLD = "#ffc93f";
const GEMS = ["#ff5f7a", "#3fb8ff", "#4fd68a", "#b58bff"] as const;
/** The coins in the gap under the lid, drawn on the drawn shell. */
const HOARD = Array.from({ length: 15 }, (_, i) => {
  const x = 15 + i * 5;
  return [x, 53.4 + 4 * (1 - ((x - 50) / 36) ** 2) + (i % 2) * 2.4, i] as const;
});
const hoard = (p: BodyPaint) =>
  fill("M10 47Q50 55 90 47V62Q50 70 10 62Z", "#6b3a12") +
  HOARD.map(
    ([x, y, i]) =>
      `<ellipse cx="${x}" cy="${f(y)}" rx="4.4" ry="3.7" fill="${i % 3 ? GOLD : lit(GOLD, 0.6)}" stroke="${p.line}" stroke-width="1.2"/>` +
      stroke(
        `M${x - 1.8} ${f(y - 1.4)}Q${x} ${f(y - 2.6)} ${x + 1.8} ${f(y - 1.4)}`,
        "#fff3b0",
        1.1,
      ),
  ).join("") +
  (
    [
      [25, 53, 0],
      [41, 56, 1],
      [59, 56, 2],
      [75, 53, 3],
    ] as const
  )
    .map(([x, y, i]) => put(gem(p, 3.4, GEMS[i]), x, y))
    .join("");
/** Two gold straps over the lid and down the box, riveted. */
const straps = (p: BodyPaint) =>
  [
    ["M36 24Q28 34 26.4 49", "M25.6 60Q25.4 70 26 78"],
    ["M64 24Q72 34 73.6 49", "M74.4 60Q74.6 70 74 78"],
  ]
    .flat()
    .map(
      (d) =>
        stroke(d, p.line, 8) +
        stroke(d, p.c.body, 5) +
        stroke(d, "#fff0b8", 1.2, 0.7),
    )
    .join("");
/** A crystal cluster that grew through the lid, its foot at (0, 0). */
const crystals = (p: BodyPaint) => {
  const one = (x: number, h: number, w: number, turn: number, c: string) =>
    put(
      fill(`M${-w} 3V${-h * 0.62}L0 ${-h}L${w} ${-h * 0.62}V3Z`, c) +
        fill(`M0 3V${-h}L${w} ${-h * 0.62}V3Z`, deep(c), 0.45) +
        stroke(`M${-w * 0.4} -1V${-h * 0.56}`, "#fff", 1.2, 0.85) +
        stroke(
          `M${-w} 3V${-h * 0.62}L0 ${-h}L${w} ${-h * 0.62}V3`,
          p.line,
          1.6,
        ),
      x,
      0,
      { turn },
    );
  return (
    one(-6, 13, 3.4, -26, GEMS[0]) +
    one(6.4, 14, 3.6, 24, GEMS[1]) +
    one(0, 20, 4.8, -2, p.c.trim)
  );
};
/** A pirate's kerchief, knotted behind, (0, 0) where a hat would sit. */
const kerchief = (p: BodyPaint, view: BodyView) => {
  const c = p.c.trim;
  const ends =
    "M14 -2C19 -6 24 -5 27 -7C27 -3 24.6 0 21 0.4C24 2 25 5 24.6 8C20 8 16 4 13 1Z";
  return (
    fill(ends, deep(c)) +
    stroke(ends, p.line, 1.6) +
    form(
      p,
      `kerchief-${view}`,
      "M-17.6 3.6C-18.6 -6 -11 -12.6 0 -12.6C11 -12.6 18.6 -6 17.6 3.6Q0 -4.6 -17.6 3.6Z",
      c,
      shade([-4, -4, 17, 13], deep(c), 0.6) +
        (
          [
            [-9, -5],
            [-2, -9],
            [1, -3.4],
            [8, -7],
            [12.4, -1.4],
            [-13.4, 0],
          ] as const
        )
          .map(([x, y]) => oval(x, y, 1.5, 1.4, "#fff", 0.95))
          .join(""),
      { w: 1.9 },
    ) +
    stroke("M-16.4 1.4Q0 -6.8 16.4 1.4", lit(c, 0.7), 1.3, 0.8)
  );
};
const lock = (p: BodyPaint) =>
  `<path d="M-7 -5H7V4Q7 9 0 11Q-7 9 -7 4Z" fill="${GOLD}" stroke="${p.line}" stroke-width="1.8" stroke-linejoin="round"/>` +
  oval(0, 0.6, 2, 2, p.line) +
  stroke("M0 1.4V6", p.line, 2) +
  stroke("M-4.6 -2.6H2", "#fff3b0", 1.4);
/** A pull ring, at its sides. */
const handle = (p: BodyPaint) =>
  `<circle cy="3" r="5.6" fill="none" stroke="${p.line}" stroke-width="5"/><circle cy="3" r="5.6" fill="none" stroke="${GOLD}" stroke-width="2.6"/>` +
  `<rect x="-4" y="-5.4" width="8" height="5" rx="1.6" fill="${lit(GOLD, 0.4)}" stroke="${p.line}" stroke-width="1.5"/>`;

/** Treasure Shell: a chest that won't shut, and a kerchief. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const wood = lit(p.c.accent, 0.1);
  const grown = roundDome(view, [
    { lon: 70, down: 9, out: 0.6, size: 0.62, draw: () => crystals(p) },
    { lon: 250, down: 9, out: 0.6, size: 0.62, draw: () => crystals(p) },
  ]);
  return {
    body: {
      shell: {
        dome: wood,
        smooth: true,
        on: overDome(
          view,
          stroke(
            "M14 40Q50 47 86 40M20 32Q50 38 80 32M10 71Q50 79 90 71",
            deep(deep(wood)),
            1.7,
            0.75,
          ) +
            stroke(
              "M24 37Q40 41 52 41.6M58 35.4Q66 35.6 73 34",
              lit(wood, 0.7),
              1.3,
              0.6,
            ) +
            hoard(p) +
            stroke("M10 47.6Q50 55.6 90 47.6", p.line, 6) +
            stroke("M10 47.2Q50 55.2 90 47.2", p.c.body, 3.4) +
            straps(p),
        ),
        rim: lit(p.c.body, 0.3),
      },
    },
    behind: {
      body: (pastShell(view, kerchief(p, view)).body ?? "") + grown.far,
    },
    hat: at && put(kerchief(p, view), at.x, at.y + 1, { sx: at.k }),
    on: {
      body:
        grown.near +
        put(crystals(p), x, top + 2, { sx: 0.86 }) +
        (isBehind(view)
          ? onDome(view, lock(p), 50, 64)
          : view === "side"
            ? onDome(view, handle(p), 50, 66, { size: 0.9 })
            : ""),
    },
  };
};
export const treasure: SkinLook = { draw, hatAt: HAT_AT };
