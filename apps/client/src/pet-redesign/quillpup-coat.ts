import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { coat, fan, type Fan, type Row, type TipPaint } from "./quills";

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
