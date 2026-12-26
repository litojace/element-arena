import { redesignOf } from "../champion-redesign/registry";
import {
  browLine,
  curveThrough,
  headOutline,
  headSpan,
  outlineBottom,
  skullTop,
  overWholeSkull,
} from "./head-fit";
import type { Kit } from "./modern-designs";

/**
 * Headwear that covers a whole skull (a racing helmet, a wound turban, a
 * wrestler's hood) on a redesigned head, which is far deeper from the face to
 * the back than today's: from above the brow in front, over the crown, down
 * the back of the head. Its outline is the champion's own, measured in each
 * view, so no skull is left bare behind it. Everything is in the finished
 * picture's units: put it on a head layer through `wrap`.
 */
export interface FullHeadwear {
  /** The whole piece, closed. */
  outline: string;
  /**
   * A line round it `v` of the way up from its rim (0) to its crown (1), from
   * u0 to u1: -1 to 1 across the picture, or in profile from the back of the
   * head to the face.
   */
  round: (v: number, u0?: number, u1?: number) => string;
  /** A panel of it between two heights, closed. */
  panel: (v0: number, v1: number, u0?: number, u1?: number) => string;
  /** One place on it. */
  at: (u: number, v: number) => Point;
  /** For a head layer, marked as worn there (costume-fit.spec.ts). */
  wrap: (svg: string) => string;
}
type Point = [number, number];
type View = Pick<Kit, "id" | "side" | "back">;

export interface FullHeadwearFit {
  /** How far above the brow it ends in front. */
  open?: number;
  /** How far down the back of the head it comes: 0 the brow, 1 the chin. */
  nape?: number;
  /** How thick it is over the skull. */
  thick?: number;
}

const STEP = 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** It on this champion's head, or null on today's bodies, which keep their own drawing. */
export function fullHeadwear(
  k: View,
  { open = 5, nape = 0.5, thick = 2.4 }: FullHeadwearFit = {},
): FullHeadwear | null {
  if (!redesignOf(k.id)) return null;
  const top = skullTop(k),
    brow = browLine(k),
    front = brow - open,
    back = lerp(brow, outlineBottom(headOutline(k)), nape);
  // Where its rim meets the head's outline, on the picture's left and right.
  const temple = front + 6;
  const [endL, endR] = k.back
    ? [back, back]
    : k.side
      ? k.side < 0
        ? [front, back]
        : [back, front]
      : [temple, temple];

  /** Its own edge at height y: the skull's, a little out. */
  const span = (y: number): Point => {
    const [a, b] = headSpan(k, Math.max(top, y));
    return [a - thick, b + thick];
  };
  const low = Math.max(endL, endR);
  const rows: { y: number; span: Point }[] = [];
  for (let y = top; y <= low; y += STEP) rows.push({ y, span: span(y) });
  const [left] = span(endL),
    [, right] = span(endR);

  /** How much the shell raises the skull's own line at height y: most at the top. */
  const raised = (y: number) => y - thick * Math.max(0, 1 - (y - top) / 24);
  /** The crown over x: where the outline first reaches that far out. */
  const crownAt = (x: number) => {
    const i = rows.findIndex(({ span: [a, b] }) => a <= x && x <= b);
    if (i < 0) return raised(low);
    if (i === 0) return raised(top);
    const side = x < rows[i - 1].span[0] ? 0 : 1,
      from = rows[i - 1].span[side],
      to = rows[i].span[side];
    return raised(rows[i - 1].y + (STEP * (x - from)) / (to - from));
  };
  /** The rim under x: round the head from the front, down behind the eye in profile. */
  const rimAt = (x: number) => {
    const t = (x - left) / (right - left);
    if (!k.side) {
      const middle = k.back ? back + 4 : front;
      return lerp(endL, middle, 1 - (2 * t - 1) ** 2);
    }
    const behind = k.side < 0 ? t : 1 - t;
    const fall = Math.max(0, (behind - TEMPLE) / (1 - TEMPLE));
    return lerp(front, back, fall * fall * (3 - 2 * fall));
  };
  const at = (u: number, v: number): Point => {
    const x = lerp(left, right, ((k.side || 1) * u + 1) / 2),
      rim = rimAt(x);
    return [r1(x), r1(lerp(rim, Math.min(rim, crownAt(x)), v))];
  };
  const along = (v: number, u0: number, u1: number) =>
    Array.from({ length: 13 }, (_, i) => at(lerp(u0, u1, i / 12), v));

  const edge = (end: number, side: 0 | 1): Point[] =>
    rows
      .filter(({ y }) => y < end - STEP / 2)
      .map(({ y, span: s }) => [s[side], raised(y)]);
  const facing = k.side || 1;
  return {
    outline: `${curveThrough([
      [left, endL],
      ...edge(endL, 0).reverse(),
      ...edge(endR, 1),
      [right, endR],
    ])}${curveThrough(along(0, facing, -facing)).replace("M", "L")}Z`,
    round: (v, u0 = -1, u1 = 1) => curveThrough(along(v, u0, u1)),
    panel: (v0, v1, u0 = -1, u1 = 1) =>
      `${curveThrough(along(v0, u0, u1))}${curveThrough(along(v1, u1, u0)).replace("M", "L")}Z`,
    at,
    wrap: overWholeSkull(k),
  };
}
/** How far back from the face the rim stays level, over the eye, in profile. */
const TEMPLE = 0.5;
