import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { twistedCord } from "../../edging";
import type { Kit } from "../../types";

/** Rice straw, as thatch, rope and rain capes are made of it. */
export const STRAW = {
  lit: "#fff0b4",
  base: "#e6bd5c",
  mid: "#c48f35",
  deep: "#7d4f1a",
};
const n = (v: number) => v.toFixed(1);
const between = (points: readonly Pt[], t: number): Pt => {
  const at = t * (points.length - 1),
    i = Math.min(points.length - 2, Math.floor(at)),
    f = at - i,
    [a, b] = [points[i], points[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};
/** The cut ends of straw along a line, each blade a little longer or shorter. */
const LENGTHS = [3.6, 5.4, 3, 5, 4, 5.8, 3.2];
const fringe = (edge: readonly Pt[], blades: number, down: 1 | -1) =>
  Array.from({ length: blades }, (_, i) => {
    const [x, y] = between(edge, (i + 0.5) / blades),
      [gx, gy] = between(edge, (i + 1) / blades);
    return `L${n(x)} ${n(y + LENGTHS[i % LENGTHS.length] * down)}L${n(gx)} ${n(gy)}`;
  }).join("");

/**
 * The cone of straw that keeps rain off a sauce jar, worn as a cap: tied near
 * its top, where the ends of the straw stand up in a tuft.
 */
export interface StrawCap {
  /** Where it is tied, from left to right. */
  neck: readonly [Pt, Pt];
  /** How each side swells on its way down. */
  swell: readonly [Pt, Pt];
  /** Its lower edge, from left to right. */
  foot: readonly Pt[];
  /** The tips of the tuft over the knot. */
  tuft: readonly Pt[];
  ink: string;
}
const COLORS = (k: Kit, name: string, box: [number, number, number, number]) =>
  k.linear(name, box, [
    [0, STRAW.lit],
    [0.42, STRAW.base],
    [1, STRAW.mid],
  ]);
const curve = ([ax, ay]: Pt, [sx, sy]: Pt, [bx, by]: Pt) =>
  `M${n(ax)} ${n(ay)}Q${n(sx)} ${n(sy)} ${n(bx)} ${n(by)}`;
export function strawCap(k: Kit, { neck, swell, foot, tuft, ink }: StrawCap) {
  const [l, r] = neck,
    first = foot[0],
    last = foot[foot.length - 1],
    blades = 14;
  /** One stalk from the knot to the lower edge, `t` across. */
  const stalk = (t: number, reach = 1) => {
    const end = between(foot, t),
      from = between(neck, t),
      by = between(swell, t);
    return curve(from, by, [
      by[0] + (end[0] - by[0]) * reach,
      by[1] + (end[1] - by[1]) * reach,
    ]);
  };
  const row = (from: number, count: number) =>
    Array.from({ length: count }, (_, i) =>
      stalk((i + from) / count, i % 3 === 1 ? 0.72 : 0.94),
    ).join("");
  const cone = k.form(
    `${curve(l, swell[0], first)}${fringe(foot, blades, 1)}Q${n(swell[1][0])} ${n(swell[1][1])} ${n(r[0])} ${n(r[1])}Z`,
    COLORS(k, "cone", [first[0] + 14, l[1], last[0] - 8, last[1]]),
    line(row(0.5, 13), STRAW.mid, 1.5, 0.75) +
      line(row(0.1, 11), STRAW.lit, 1.2, 0.8) +
      line(row(0.35, 9), STRAW.deep, 0.9, 0.55) +
      flat(
        `${smooth(foot, false)}L${n(last[0])} ${n(last[1] + 9)}L${n(first[0])} ${n(first[1] + 9)}Z`,
        STRAW.deep,
        0.22,
      ),
  );
  const stalks = tuft.map((tip, i) => {
    const [x, y] = between(neck, (i + 0.5) / tuft.length);
    return `M${n(x)} ${n(y)}Q${n(x + (tip[0] - x) * 0.3)} ${n(y + (tip[1] - y) * 0.6)} ${n(tip[0])} ${n(tip[1])}`;
  });
  // Each stalk over the last, from the outside in.
  const spray = [...stalks.keys()]
    .sort(
      (a, b) =>
        Math.abs(b - (stalks.length - 1) / 2) -
        Math.abs(a - (stalks.length - 1) / 2),
    )
    .map(
      (i) =>
        line(stalks[i], ink, 7) +
        line(stalks[i], i % 2 ? STRAW.base : STRAW.lit, 3.6) +
        line(stalks[i], STRAW.mid, 0.9, 0.7),
    )
    .join("");
  const tie: Pt[] = [
    [l[0] - 1.4, l[1] - 1],
    [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 1.8],
    [r[0] + 1.4, r[1] - 1],
  ];
  return cone + spray + rope(tie, 5.4, ink);
}
/** Rope laid from it. */
export const rope = (run: readonly Pt[], width: number, ink: string) =>
  twistedCord(
    run,
    width,
    [STRAW.base, STRAW.deep, ink],
    Math.max(6, Math.round(width * 1.6)),
  );
