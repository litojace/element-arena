import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { f, fill, stroke, url } from "./kit";
import {
  coat,
  fan,
  quillTip,
  type Fan,
  type Row,
  type TipPaint,
} from "./quills";

/** Quillpup's whole coat of quills in each view, by where each quill grows. */
const BACK_FANS = (x: number): Fan => ({
  x,
  y: 55,
  from: -214,
  to: 34,
  n: 14,
  root: 25.4,
  tip: 32.6,
  tone: 0.45,
  taper: 0.12,
});
/** The fans round it, the far one first. */
const FANS: Record<BodyView, readonly Fan[]> = {
  front: [
    {
      x: 50,
      y: 57,
      from: -212,
      to: 32,
      n: 13,
      root: 25,
      tip: 32.6,
      tone: 0.45,
      taper: 0.3,
    },
    { x: 50, y: 57, from: -196, to: 16, n: 11, root: 22, tip: 29 },
  ],
  front3q: [
    {
      x: 53,
      y: 57,
      from: -170,
      to: 58,
      n: 12,
      root: 25,
      tip: 32.6,
      sweep: 4,
      tone: 0.45,
      taper: 0.3,
    },
    { x: 53, y: 57, from: -160, to: 46, n: 10, root: 22, tip: 29, sweep: 4 },
  ],
  side: [
    {
      x: 54,
      y: 58,
      from: -128,
      to: 74,
      n: 11,
      root: 24.6,
      tip: 32.6,
      sweep: 7,
      tone: 0.45,
      taper: 0.3,
    },
    {
      x: 54,
      y: 58,
      from: -118,
      to: 66,
      n: 9,
      root: 19,
      tip: 28.6,
      sweep: 7,
      taper: 0.3,
    },
  ],
  back3q: [BACK_FANS(52)],
  back: [BACK_FANS(50)],
};
const backRows = (x: number): Row[] => [
  { x, y: 69, half: 21.4, n: 4 },
  { x, y: 60.4, half: 26.4, n: 5 },
  { x, y: 51.4, half: 28, n: 6 },
  { x, y: 42.4, half: 25.8, n: 5 },
  { x, y: 33.4, half: 20, n: 4 },
  { x, y: 25.4, half: 10, n: 2 },
];
/** `tips`: another color for some quills' tips (TipPaint). */
export function wholeCoat(p: BodyPaint, view: BodyView, tips?: TipPaint) {
  const fans = FANS[view].map((o, i) => fan(p, o, tips && ((k) => tips(i, k))));
  if (view !== "back" && view !== "back3q") return fans.join("");
  const x = FANS[view][0]!.x;
  const over = tips && ((row: number, k: number) => tips(row + 2, k));
  return fans.join("") + coat(p, view, [x, 55, 27], backRows(x), 11.4, over);
}

/** Where the quiff is in each view that shows it. */
export const QUIFF = {
  front: { dx: 0, k: 1 },
  front3q: { dx: -3.4, k: 0.95 },
  side: { dx: 1, k: 0.86 },
} as const;
/**
 * Three locks of quills swept up over the brow, `dx` off the middle; `on` is
 * painted on them, drawn as from the front; `paint`, their own color.
 */
export function quiff(
  p: BodyPaint,
  dx: number,
  k: number,
  on = "",
  paint = url(p, "n-tint"),
) {
  const x = (n: number) => f(50 + dx + n * k);
  const d = `M${x(-21)} 46.6C${x(-23)} 40.2 ${x(-17)} 34.3 ${x(-10)} 33.2C${x(-9)} 30.1 ${x(-4)} 27.1 ${x(3)} 26.8C${x(1.4)} 28.8 ${x(1.8)} 30.1 ${x(3.4)} 31.3C${x(8)} 29.8 ${x(13)} 30.1 ${x(17)} 32.7C${x(14.6)} 33.7 ${x(14)} 35.0 ${x(14.8)} 36.4C${x(19.6)} 38.2 ${x(22.6)} 41.9 ${x(21)} 46.6C${x(18)} 43.2 ${x(14)} 43.1 ${x(11)} 44.9Q${x(8)} 48.6 ${x(5)} 44.8Q${x(1)} 50.6 ${x(-4)} 44.8Q${x(-8)} 48.8 ${x(-11)} 44.8C${x(-15)} 43.1 ${x(-19)} 43.4 ${x(-21)} 46.6Z`;
  return (
    fill(d, paint) +
    (on &&
      `<clipPath id="${p.id("n-quiff")}"><path d="${d}"/></clipPath><g clip-path="url(#${p.id("n-quiff")})"><g transform="translate(${f(50 + dx - 50 * k)} 0) scale(${k} 1)">${on}</g></g>`) +
    stroke(
      `M${x(-12)} 41.4Q${x(-10)} 36.9 ${x(-5)} 34.7M${x(-2)} 41.4Q${x(-1)} 37.4 ${x(3)} 35.2M${x(8)} 41.1Q${x(8.6)} 38.2 ${x(11)} 36.9`,
      quillTip(p),
      1.5,
      0.9,
    ) +
    stroke(d, p.line, 1.7)
  );
}
