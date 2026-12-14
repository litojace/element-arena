import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";

/**
 * A saint's mandorla of crystal (Auralynx, the meditating saint): a tall
 * almond of light round the whole figure, its rim gold, set with crystals,
 * on the back piece's layer: behind the fighter from the front and the
 * side, over its back (and head) from behind, as every back piece is. It
 * rises clear of the ears and their crystals, so no head part is ever
 * drawn over its rim (CLAUDE.md, the halo rule). From the side it is the
 * almond edge on, a narrow sliver behind the back of the head. Its
 * crystals pulse at Stage III.
 */
/** Its right half, top to bottom, round x 100 (art units, front view). */
const HALF: readonly [number, number][] = [
  [100, -40],
  [151, -10],
  [164, 44],
  [162, 110],
  [138, 162],
  [100, 192],
];
/** Edge on from the side, the almond keeps this share of its width. */
const EDGE_ON = 0.14;
/** From the side it stands this far behind the head's centre. */
const BEHIND = 54;

/** The whole almond's outline, scaled to `w` of its width round `x`. */
function outline(x: number, w: number): [number, number][] {
  const right = HALF.map(([px, py]): [number, number] => [
    x + (px - 100) * w,
    py,
  ]);
  const left = right
    .slice(1, -1)
    .reverse()
    .map(([px, py]): [number, number] => [2 * x - px, py]);
  return [...right, ...left];
}

/** A closed smooth path through `pts` (Catmull-Rom as cubics). */
function smooth(pts: readonly [number, number][]): string {
  const n = pts.length,
    at = (i: number) => pts[(i + n) % n];
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d +=
      `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ` +
      `${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + "Z";
}

export function mandorla(k: Kit, light: string, stage: number): string {
  const w = k.side ? EDGE_ON : 1,
    x = 100 - k.side * BEHIND;
  const pts = outline(x, w);
  const d = smooth(pts);
  const inner = smooth(
    outline(x, w * 0.9).map(([px, py]) => [px, py * 0.94 + 6]),
  );
  const rim =
    k.path(d, light, "none", 0).replace("/>", ' opacity=".14"/>') +
    k.path(d, "none", k.ink, 4.4) +
    k.path(d, "none", GLAZE.gilt, 2.6) +
    k.path(d, "none", GLAZE.white, 0.7).replace("/>", ' opacity=".8"/>') +
    k.path(inner, "none", GLAZE.gilt, 0.9).replace("/>", ' opacity=".7"/>');
  // Crystals on the rim: its top and foot, and its widest points (only the
  // near one from the side).
  const top = pts[0],
    foot = pts[HALF.length - 1],
    widest = pts[2],
    far = pts[pts.length - 2];
  const at = k.side ? [top, foot, widest] : [top, foot, widest, far];
  const crystal = ([cx, cy]: [number, number], s: number) =>
    k.path(
      `M${r1(cx)} ${r1(cy - s)}L${r1(cx + s * 0.6)} ${r1(cy)}L${r1(cx)} ${r1(cy + s)}L${r1(cx - s * 0.6)} ${r1(cy)}Z`,
      light,
      k.ink,
      1.2,
    );
  const gems = at.map((p, i) => crystal(p, i < 2 ? 8 : 6.5)).join("");
  return (
    `<g data-goldmend-mandorla="1">${rim}` +
    (stage >= 3 ? k.lume("pulse", gems, 2, light) : gems) +
    "</g>"
  );
}
