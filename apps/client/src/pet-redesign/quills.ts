import type { BodyPaint } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import { deep, f, fill, lit, stroke } from "./kit";

/** Fat, round-tipped quills, dark to a cream tip: soft to look at. */
const RAD = Math.PI / 180;
export const quillTip = (p: BodyPaint) =>
  lit(mix(p.c.belly, p.c.accent, 0.12), 0.2);

export interface Fan {
  x: number;
  y: number;
  /** From and to, in degrees (0 right, -90 up). */
  from: number;
  to: number;
  n: number;
  /** Where the quills part, and their tips. */
  root: number;
  tip: number;
  /** Degrees each tip leans on past its root. */
  sweep?: number;
  /** 0 the quills' own color, 1 its deep one. */
  tone?: number;
  /** How much shorter the first and the last are. */
  taper?: number;
}
/** The color of one quill's tip, by its row and its place there; none: as the others. */
export type TipPaint = (row: number, i: number) => string | undefined;
/** The tips of a row: the usual ones as one shape, then those of their own color. */
const paintTips = (
  p: BodyPaint,
  tips: readonly string[],
  own?: (i: number) => string | undefined,
) =>
  fill(tips.filter((_, i) => !own?.(i)).join(""), quillTip(p)) +
  tips.map((d, i) => (own?.(i) ? fill(d, own(i)!) : "")).join("");
/** A fan of quills round (x, y), one outline. */
export function fan(
  p: BodyPaint,
  o: Fan,
  own?: (i: number) => string | undefined,
) {
  const { x, y, from, to, n, root, tip, sweep = 0, tone = 0, taper = 0.2 } = o;
  const half = (to - from) / n / 2;
  const at = (deg: number, r: number) =>
    `${f(x + Math.cos(deg * RAD) * r)} ${f(y + Math.sin(deg * RAD) * r)}`;
  let d = `M${x} ${y}L${at(from, root)}`;
  const tips: string[] = [];
  for (let i = 0; i < n; i++) {
    const mid = from + half * (2 * i + 1);
    const edge = Math.abs((2 * i + 1) / n - 1);
    const r = tip - (tip - root) * taper * edge ** 2 * 2;
    const reach = r - root;
    const a = mid + sweep;
    d += `Q${at(mid - half * 0.75 + sweep * 0.4, root + reach * 0.62)} ${at(a - half * 0.2, r - reach * 0.06)}Q${at(a, r + reach * 0.05)} ${at(a + half * 0.2, r - reach * 0.06)}Q${at(mid + half * 0.75 + sweep * 0.4, root + reach * 0.62)} ${at(mid + half, root)}`;
    tips.push(
      `M${at(a - half * 0.52, r - reach * 0.44)}Q${at(a, r - reach * 0.62)} ${at(a + half * 0.52, r - reach * 0.44)}Q${at(a + half * 0.3, r - reach * 0.14)} ${at(a, r - reach * 0.05)}Q${at(a - half * 0.3, r - reach * 0.14)} ${at(a - half * 0.52, r - reach * 0.44)}Z`,
    );
  }
  d += "Z";
  const c = p.c.accent;
  return (
    fill(d, mix(c, deep(c), tone)) +
    paintTips(p, tips, own) +
    stroke(d, p.line, 1.7)
  );
}

export interface Row {
  y: number;
  /** The row's middle and half width. */
  x: number;
  half: number;
  n: number;
  /** How far its ends rise over its middle (in quills); below 0 they drop. */
  rise?: number;
}
/**
 * A coat of quills lying down, row over row, seen from behind or on the
 * crown: the lowest row first, lighter toward the light.
 */
export function quillRows(
  p: BodyPaint,
  rows: readonly Row[],
  long: number,
  own?: TipPaint,
) {
  const c = p.c.accent;
  return [...rows]
    .sort((a, b) => b.y - a.y)
    .map((r, i, all) => {
      const w = (r.half * 2) / r.n;
      let d = `M${f(r.x - r.half)} ${r.y}`;
      const tips: string[] = [];
      for (let k = 0; k < r.n; k++) {
        const x0 = r.x - r.half + k * w,
          mid = x0 + w / 2,
          out = (mid - r.x) / r.half;
        const y0 = r.y - Math.abs(out) ** 2 * long * (r.rise ?? 0.28);
        const tx = mid + out * w * 0.35,
          ty = y0 + long;
        d += `C${f(x0 + w * 0.06)} ${f(y0 + long * 0.34)} ${f(tx - w * 0.2)} ${f(ty)} ${f(tx)} ${f(ty)}C${f(tx + w * 0.2)} ${f(ty)} ${f(x0 + w * 0.94)} ${f(y0 + long * 0.34)} ${f(x0 + w)} ${f(r.y)}`;
        tips.push(
          `M${f(tx - w * 0.2)} ${f(ty - long * 0.34)}Q${f(tx)} ${f(ty - long * 0.5)} ${f(tx + w * 0.2)} ${f(ty - long * 0.34)}Q${f(tx + w * 0.12)} ${f(ty - long * 0.05)} ${f(tx)} ${f(ty - long * 0.05)}Q${f(tx - w * 0.12)} ${f(ty - long * 0.05)} ${f(tx - w * 0.2)} ${f(ty - long * 0.34)}Z`,
        );
      }
      const up = i / Math.max(1, all.length - 1);
      return (
        fill(
          `${d}V${f(r.y - long)}H${f(r.x - r.half)}Z`,
          up < 0.5 ? mix(c, deep(c), 0.5 - up) : lit(c, (up - 0.5) * 0.36),
        ) +
        paintTips(p, tips, own && ((k) => own(i, k))) +
        stroke(d, p.line, 1.1)
      );
    })
    .join("");
}

/**
 * The coat over a round back: its rows under a dome round (x, y), and the
 * dome's own edge.
 */
export function coat(
  p: BodyPaint,
  view: string,
  [x, y, r]: readonly [number, number, number],
  rows: readonly Row[],
  long: number,
  own?: TipPaint,
) {
  const clip = p.id(`n-coat-${view}`);
  const dome = `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}`;
  return (
    `<clipPath id="${clip}"><path d="${dome}V100H${x - r}Z"/></clipPath>` +
    `<g clip-path="url(#${clip})">${quillRows(p, rows, long, own)}</g>`
  );
}
