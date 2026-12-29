/** One long arm of Shadopus' as a single body, however its thickness changes
 *  along it: skin, a light underside, suckers that grow with it. In the pen's
 *  own units. (The eight of episode 1's branch: props/ink-eye.ts.) */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { INK_COLORS } from "../../../props/ink-colors";

const { light, mid, dark, accent, glow } = INK_COLORS;
export const TUBE_COLORS = {
  lit: mixHex(mid, light, 0.35),
  skin: mixHex(dark, mid, 0.62),
  shade: mixHex(mixHex(dark, mid, 0.62), accent, 0.45),
  under: mixHex(light, glow, 0.12),
  underDeep: mixHex(mid, light, 0.4),
  line: accent,
} as const;

export type Pt = readonly [number, number];
export interface Tube {
  /** Its middle line, evenly spaced from the root on. */
  spine: readonly Pt[];
  /** Half its thickness, from 0 at its root to 1 at its end. */
  half: (k: number) => number;
  /** Lying on the floor it is seen this much flatter. */
  flat?: number;
}

export const bezier =
  (a: Pt, b: Pt, c: Pt, d: Pt) =>
  (k: number): Pt => {
    const u = 1 - k,
      [p, q, r, s] = [u * u * u, 3 * u * u * k, 3 * u * k * k, k * k * k];
    return [
      p * a[0] + q * b[0] + r * c[0] + s * d[0],
      p * a[1] + q * b[1] + r * c[1] + s * d[1],
    ];
  };
/** A line through many points, as so many at even distances. */
export function evenly(line: readonly Pt[], count = 160): Pt[] {
  const gone = [0];
  for (let i = 1; i < line.length; i++)
    gone.push(
      gone[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
    );
  const long = gone[gone.length - 1];
  if (!(long > 0)) throw new Error(`Ink tube: ${line.length} points, no way`);
  let i = 1;
  return Array.from({ length: count + 1 }, (_, n) => {
    const at = (n / count) * long;
    while (i < line.length - 1 && gone[i] < at) i++;
    const k = (at - gone[i - 1]) / (gone[i] - gone[i - 1] || 1),
      [x0, y0] = line[i - 1],
      [x1, y1] = line[i];
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k] as const;
  });
}

/** Corners rounded off: each point gives half its place to its neighbors. */
export function rounded(line: readonly Pt[], times = 14): readonly Pt[] {
  let smooth = line;
  for (let k = 0; k < times; k++)
    smooth = smooth.map((p, i) =>
      i === 0 || i === smooth.length - 1
        ? p
        : [
            (smooth[i - 1][0] + 2 * p[0] + smooth[i + 1][0]) / 4,
            (smooth[i - 1][1] + 2 * p[1] + smooth[i + 1][1]) / 4,
          ],
    );
  return smooth;
}
/** Its outline, `more` wider all round, `share` of its thickness. */
export function tubePath(
  { spine, half, flat = 1 }: Tube,
  { more = 0, share = 1 } = {},
): Path2D {
  const path = new Path2D(),
    last = spine.length - 1;
  spine.forEach(([x, y], i) => {
    const r = half(i / last) * share + more;
    path.moveTo(x + r, y);
    path.ellipse(x, y, r, r * flat, 0, 0, Math.PI * 2);
  });
  return path;
}

/** One sucker: its rim, its pale cup, and where it is `deep` its middle too. */
export function drawSucker(
  c: CanvasRenderingContext2D,
  [x, y]: Pt,
  size: number,
  { flat = 1, deep = false } = {},
) {
  const rim = mixHex(TUBE_COLORS.underDeep, accent, 0.2),
    rings = [
      [1, 0, rim],
      [0.72, 0.16, light],
      ...(deep ? [[0.34, 0.2, rim] as const] : []),
    ] as const;
  for (const [k, down, color] of rings) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y + size * down, size * k, size * k * flat, 0, 0, 7);
    c.fill();
  }
}
/** Suckers by twos, `aside` its middle by that share of its half: each pair as
 *  far from the last as it is large. */
export function drawSuckers(
  c: CanvasRenderingContext2D,
  { spine, half, flat = 1 }: Tube,
  {
    from,
    to = 1,
    size,
    aside,
    apart,
  }: {
    from: number;
    to?: number;
    size: number;
    aside: readonly number[];
    apart: number;
  },
) {
  const last = spine.length - 1;
  let since = Infinity;
  for (let i = Math.max(1, Math.round(from * last)); i <= to * last; i++) {
    const [x, y] = spine[i],
      [px, py] = spine[i - 1],
      long = Math.hypot(x - px, y - py) || 1,
      [nx, ny] = [-(y - py) / long, (x - px) / long],
      r = half(i / last);
    since += long;
    if (since < r * apart) continue;
    since = 0;
    for (const side of aside) {
      const at: Pt = [x + nx * r * side, y + ny * r * side * flat];
      drawSucker(c, at, r * size, { flat });
    }
  }
}
