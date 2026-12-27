import {
  flat,
  line,
  smooth,
  taper,
  type Pt,
} from "../../champion-redesign/kit";
import type { Fabric } from "./fabric";
import type { Kit } from "./types";

/**
 * What gives cloth its form: folds, crisp along the crease and soft away from
 * it, the shade other things cast on it, and edges with a thickness.
 */
const n = (v: number) => +v.toFixed(2);

/** The curve through a few points, evenly sampled: `count` places on it. */
export function sampled(points: readonly Pt[], count: number): Pt[] {
  const last = points.length - 1,
    at = (i: number) => points[Math.max(0, Math.min(last, i))];
  return Array.from({ length: count }, (_, i): Pt => {
    const u = (last * i) / (count - 1),
      j = Math.min(last - 1, Math.floor(u)),
      s = u - j;
    const [p0, p1, p2, p3] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
    const axis = (a: 0 | 1) =>
      p1[a] +
      0.5 *
        s *
        (p2[a] -
          p0[a] +
          s *
            (2 * p0[a] -
              5 * p1[a] +
              4 * p2[a] -
              p3[a] +
              s * (3 * (p1[a] - p2[a]) + p3[a] - p0[a])));
    return [axis(0), axis(1)];
  });
}

/**
 * Color that starts crisp along a curve and fades out `width` to its left as
 * it runs (to its right below 0). `full`: as wide at its ends as in the middle.
 */
export function fading(
  k: Kit,
  name: string,
  points: readonly Pt[],
  width: number,
  color: string,
  strength: number,
  full = false,
) {
  const spots = sampled(points, 7);
  const away = spots.map(([x, y], i): Pt => {
    const [ax, ay] = spots[Math.max(0, i - 1)],
      [bx, by] = spots[Math.min(6, i + 1)],
      long = Math.hypot(bx - ax, by - ay) || 1,
      reach = width * (full ? 1 : Math.sin((Math.PI * (i + 0.35)) / 6.7));
    return [x + ((by - ay) / long) * reach, y - ((bx - ax) / long) * reach];
  });
  const [x1, y1] = spots[3],
    [x2, y2] = away[3];
  return flat(
    `${smooth(spots, false)}${smooth([...away].reverse(), false).replace("M", "L")}Z`,
    k.linear(
      name,
      [n(x1), n(y1), n(x2), n(y2)],
      [
        [0, color, strength],
        [0.45, color, n(strength * 0.42)],
        [1, color, 0],
      ],
    ),
  );
}

/**
 * One fold down a cloth: the shaded hollow on one side of its crease, the lit
 * ridge on the other, and the crease itself where it is deep.
 */
export function fold(
  k: Kit,
  name: string,
  points: readonly Pt[],
  width: number,
  { light, deep, weave }: Fabric,
  { depth = 0.7, crease = 1.3 }: { depth?: number; crease?: number } = {},
) {
  const gloss =
    weave === "silk"
      ? 0.85
      : weave === "velvet"
        ? 0.8
        : weave === "hemp"
          ? 0.5
          : 0.4;
  return (
    fading(k, `${name}s`, points, width, deep, depth) +
    fading(k, `${name}l`, points, width * -0.75, light, depth * gloss) +
    (crease ? flat(taper(points, crease), deep, 0.75) : "")
  );
}

/** The shade the head throws over the shoulders and the chest. */
export const headShade = (
  k: Kit,
  { deep }: Fabric,
  [top, bottom]: readonly [number, number] = [112, 138],
) =>
  flat(
    `M20 ${top - 20}H180V${bottom}H20Z`,
    k.linear(
      // Named for its cloth: two cloths under one head each keep their shade.
      `headshade${deep.slice(1)}-${top}-${bottom}`,
      [0, top, 0, bottom],
      [
        [0, deep, 0.9],
        [0.4, deep, 0.5],
        [1, deep, 0],
      ],
    ),
  );

/**
 * A finished edge, drawn inside the cloth it belongs to: the turned hem in
 * `color`, lit along its fold, and the thin shade it throws on the cloth.
 */
export const hem = (
  d: string,
  { deep }: Fabric,
  color: string,
  light: string,
  width = 3,
) =>
  line(d, deep, n(width * 2 + 1.8), 0.45) +
  line(d, color, n(width * 2)) +
  line(d, light, n(width * 0.62), 0.55);

/** A seam: the line where two pieces meet, and the lit lip beside it. */
export const seam = (
  points: readonly Pt[],
  { deep, light }: Fabric,
  width = 1.1,
) =>
  line(
    smooth(
      points.map(([x, y]): Pt => [x - 0.9, y - 0.5]),
      false,
    ),
    light,
    width,
    0.45,
  ) + line(smooth(points, false), deep, width, 0.85);

/** Running stitches along a line. */
export const stitches = (d: string, color: string, width = 0.9, gap = 2.2) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${gap} ${gap * 0.8}" stroke-linecap="butt"/>`;
