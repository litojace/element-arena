import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";
import { PRISM, type CrystalTones } from "../../ultimate-fx/crystal";
import type { Pt } from "../../ultimate-fx/solids";

type V3 = readonly [number, number, number];
const add = (a: V3, b: V3, k: number): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];
/** Light from the upper left, a little in front. */
const LIGHT: V3 = [-0.52, -0.68, 0.52];
const lightOn = (n: V3) => n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];

/**
 * A three-sided bar of glass, the kind that splits light, truly turned in
 * space: its axis at `turn` on the screen and tilted to us by `tilt`, itself
 * rolled by `roll`. The colours it splits show on its
 * darker near face.
 */
export function prismBar(
  g: G,
  at: Pt,
  turn: number,
  tilt: number,
  roll: number,
  long: number,
  r: number,
  tones: CrystalTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  const [ct, st, cu, su] = [
      Math.cos(turn),
      Math.sin(turn),
      Math.cos(tilt),
      Math.sin(tilt),
    ],
    axis: V3 = [ct * cu, st * cu, su],
    v: V3 = [-st, ct, 0],
    w: V3 = [-ct * su, -st * su, cu],
    out = (a: number): V3 =>
      add(add([0, 0, 0], v, Math.cos(a)), w, Math.sin(a)),
    corner = (j: number, along: number): Pt => {
      const p = add(
        add([0, 0, 0], out(roll + (j * Math.PI * 2) / 3), r),
        axis,
        along * long * 0.5,
      );
      return { x: at.x + p[0], y: at.y + p[1] };
    },
    shade = (n: V3) => {
      const l = lightOn(n);
      return l > 0.2
        ? mixColour(tones.mid, tones.lit, Math.min(1, (l - 0.2) * 1.5))
        : mixColour(tones.shade, tones.mid, Math.max(0, (l + 0.7) / 0.9));
    },
    faces: { pts: Pt[]; n: V3; side?: number }[] = [
      ...[0, 1, 2].map((j) => ({
        pts: [corner(j, -1), corner(j, 1), corner(j + 1, 1), corner(j + 1, -1)],
        n: out(roll + ((j + 0.5) * Math.PI * 2) / 3),
        side: j,
      })),
      { pts: [0, 1, 2].map((j) => corner(j, 1)), n: axis },
      {
        pts: [0, 1, 2].map((j) => corner(j, -1)),
        n: [-axis[0], -axis[1], -axis[2]] as const,
      },
    ],
    near = faces.filter((f) => f.n[2] > 0.02),
    dark = near
      .filter((f) => f.side !== undefined)
      .sort((p, q) => lightOn(p.n) - lightOn(q.n))[0];
  // Its ink, side by side and rounded at the corners: a joined stroke throws
  // barbs off a face seen nearly edge on.
  g.lineStyle(4, tones.ink, alpha).fillStyle(tones.ink, alpha);
  for (const f of near)
    f.pts.forEach((p, i) => {
      const q = f.pts[(i + 1) % f.pts.length];
      g.lineBetween(p.x, p.y, q.x, q.y).fillCircle(p.x, p.y, 2);
    });
  for (const f of near) {
    g.fillStyle(shade(f.n), alpha).fillPoints(f.pts, true);
    if (f !== dark || f.side === undefined) continue;
    for (let i = 0; i < 3; i++) {
      const a = -0.36 + i * 0.24,
        b = a + 0.24;
      g.fillStyle(PRISM[i], 0.8 * alpha).fillPoints(
        [
          corner(f.side, a),
          corner(f.side, b),
          corner(f.side + 1, b),
          corner(f.side + 1, a),
        ],
        true,
      );
    }
  }
  for (const f of near)
    g.lineStyle(1.4, tones.core, 0.9 * alpha).strokePoints(f.pts, true, true);
}
