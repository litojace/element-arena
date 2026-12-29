import {
  alongSpine,
  line,
  smooth,
  type Pt,
  type SpinePoint,
} from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import { sameOnBehind } from "../../../champion-redesign/plush/tail-behind";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit } from "../types";
import { plate, rivets, rune, type Steel } from "./steel";

/**
 * Plate for a limb, along the limb's own spine: overlapping lames, the upper
 * one over the lower so blows and rain run off, each bowed round the arm.
 */
export interface Lame {
  /** From where to where along the limb (0 its root, 1 its end). */
  from: number;
  to: number;
  /** How far it stands off the limb at each end. */
  ease: readonly [number, number];
  rivet?: boolean;
  /** Rune light engraved across it. */
  seam?: boolean;
}
const PLACES = 5;
const at = ({ x, y, dx, dy }: SpinePoint, out: number, on = 0): Pt => [
  x - dy * out + dx * on,
  y + dx * out + dy * on,
];
const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function lame(
  k: Kit,
  name: string,
  spine: Spine,
  { from, to, ease, rivet, seam }: Lame,
  s: Steel,
) {
  const spots = alongSpine(spine, PLACES, [from, to]),
    wide = (i: number) =>
      spots[i].half + ease[0] + ((ease[1] - ease[0]) * i) / (PLACES - 1),
    side = (way: number) => spots.map((spot, i) => at(spot, way * wide(i))),
    end = spots[PLACES - 1],
    root = spots[0];
  const lip = p(at(end, 0, wide(PLACES - 1) * 0.75)),
    top = p(at(root, 0, wide(0) * 0.35));
  const [one, other] = [side(1), side(-1)];
  const d = `${smooth(one, false)}Q${lip} ${p(other[PLACES - 1])}${smooth([...other].reverse(), false).replace(/^M\S+ [^C]+/, "")}Q${top} ${p(one[0])}Z`;
  // The light comes from the upper left, whichever way the limb runs.
  const lit = root.dx * 0.84 - root.dy * -0.55 > 0 ? 1 : -1,
    mid = spots[2],
    [ax, ay] = at(mid, wide(2) * lit),
    [bx, by] = at(mid, -wide(2) * lit),
    n = (v: number) => +v.toFixed(1);
  const span =
    ax < bx
      ? ([n(ax), n(ay), n(bx), n(by)] as const)
      : ([n(bx), n(by), n(ax), n(ay)] as const);
  return plate(k, name, d, s, {
    span,
    rim: 1.4,
    inner: seam
      ? rune(
          s,
          `M${p(at(spots[2], wide(2) * 0.62))}Q${p(at(spots[2], 0, wide(2) * 0.4))} ${p(at(spots[2], -wide(2) * 0.62))}`,
          1.2,
        )
      : rivet
        ? rivets(
            s,
            [at(spots[2], wide(2) * 0.45), at(spots[2], -wide(2) * 0.45)],
            1.2,
          )
        : "",
  });
}
/** The lames of a limb, lowest first. */
export const lames = (
  k: Kit,
  name: string,
  spine: Spine,
  rows: readonly Lame[],
  s: Steel,
) =>
  [...rows]
    .map((row, i) => ({ row, i }))
    .reverse()
    .map(({ row, i }) => lame(k, `${name}${i}`, spine, row, s))
    .join("");

/** The lames of a tail, on the line it has in this view. */
export const tailLames = (
  k: Kit,
  dir: RedesignView,
  { own, behind }: { own: Spine; behind: Spine },
  rows: readonly Lame[],
  s: Steel,
) => {
  if (dir !== "up") return lames(k, "tg", own, rows, s);
  const same = sameOnBehind(own, behind);
  return lames(
    k,
    "tg",
    behind,
    rows.map((row) => ({ ...row, from: same(row.from), to: same(row.to) })),
    s,
  );
};

/** A pointed steel shoe over a foot: three lames and a lit seam between two. */
export const sabaton = (
  k: Kit,
  name: string,
  x: number,
  s: Steel,
  half = 16,
) => {
  const y = 177.4;
  const shoe = `M${x - half * 0.72} 152Q${x - half - 1} 160 ${x - half - 1} 168.6Q${x - half - 0.6} ${y} ${x} ${y}Q${x + half + 0.6} ${y} ${x + half + 1} 168.6Q${x + half + 1} 160 ${x + half * 0.72} 152Z`;
  const across = (v: number, sag: number) =>
    `M${x - half - 2} ${v}Q${x} ${v + sag} ${x + half + 2} ${v}`;
  return plate(k, name, shoe, s, {
    span: [x - half, 158, x + half * 0.8, 176],
    rim: 1.4,
    inner:
      line(across(166.4, 6), s.deep, 3) +
      line(across(167.4, 6), s.light, 1.1, 0.7) +
      line(across(171.6, 6), s.deep, 2.6) +
      line(across(172.6, 6), s.light, 1, 0.55),
  });
};
