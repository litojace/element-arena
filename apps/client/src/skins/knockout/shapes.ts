/* Shapes and shading the finishes share, in plain Graphics calls: ink round
 * a form lit from the upper left, as the boulder and the bubble are. */
import type { G, Pt } from "./finish";

/** A form's colours: its edge, its shade, itself, its lit side. */
export interface Tone {
  ink: number;
  dark: number;
  base: number;
  light: number;
}
/** A ball of a cloud: x, y, radius. */
export type Ball = readonly [number, number, number];

/** A shape shrunk about its middle and moved by shares of its size. */
function inset(pts: readonly Pt[], k: number, dx: number, dy: number): Pt[] {
  const xs = pts.map((p) => p.x),
    ys = pts.map((p) => p.y),
    left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys),
    cx = (left + right) / 2,
    cy = (top + bottom) / 2;
  return pts.map((p) => ({
    x: cx + (p.x - cx) * k + dx * (right - left),
    y: cy + (p.y - cy) * k + dy * (bottom - top),
  }));
}

/** A solid form: shade underneath, light on its upper left, an ink edge. */
export function form(g: G, pts: readonly Pt[], tone: Tone, line = 2.4, a = 1) {
  g.fillStyle(tone.dark, a).fillPoints([...pts], true);
  g.fillStyle(tone.base, a).fillPoints(inset(pts, 0.88, -0.03, -0.05), true);
  g.fillStyle(tone.light, 0.35 * a);
  g.fillPoints(inset(pts, 0.66, -0.07, -0.1), true);
  g.fillPoints(inset(pts, 0.44, -0.11, -0.15), true);
  if (line > 0)
    g.lineStyle(line, tone.ink, a).strokePoints([...pts], true, true);
}

/** One soft shape made of balls, with one ink edge round them all. */
export function cloud(
  g: G,
  balls: readonly Ball[],
  tone: Tone,
  a = 1,
  edge = 2,
) {
  g.fillStyle(tone.ink, a);
  for (const [x, y, r] of balls) g.fillCircle(x, y, r + edge);
  g.fillStyle(tone.dark, a);
  for (const [x, y, r] of balls) g.fillCircle(x, y, r);
  g.fillStyle(tone.base, a);
  for (const [x, y, r] of balls)
    g.fillCircle(x - r * 0.1, y - r * 0.2, r * 0.84);
  g.fillStyle(tone.light, a);
  for (const [x, y, r] of balls)
    g.fillCircle(x - r * 0.2, y - r * 0.36, r * 0.5);
}

/** A soft shadow on the ground, darkest in its middle. */
export function groundShadow(g: G, x: number, y: number, w: number, a = 1) {
  for (const k of [1, 0.78, 0.55])
    g.fillStyle(0x1b120c, 0.13 * a).fillEllipse(x, y, w * k, w * 0.3 * k);
}

/** Points along a smooth curve through `through`. */
export function smoothLine(through: readonly Pt[], steps = 8): Pt[] {
  const out: Pt[] = [];
  const at = (i: number) =>
    through[Math.max(0, Math.min(through.length - 1, i))];
  for (let i = 0; i < through.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const along = (k: "x" | "y") =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push({ x: along("x"), y: along("y") });
    }
  }
  out.push(at(through.length - 1));
  return out;
}

/** A band along a line, `width(k)` wide `k` (0..1) of the way along it. */
export function band(line: readonly Pt[], width: (k: number) => number): Pt[] {
  const left: Pt[] = [],
    right: Pt[] = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      n = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      w = width(i / (line.length - 1)) / 2,
      dx = (-(b.y - a.y) / n) * w,
      dy = ((b.x - a.x) / n) * w;
    left.push({ x: p.x + dx, y: p.y + dy });
    right.push({ x: p.x - dx, y: p.y - dy });
  });
  return [...left, ...right.reverse()];
}

/** A tapering limb with an ink edge: tail, arm, tentacle. */
export function limb(
  g: G,
  line: readonly Pt[],
  width: (k: number) => number,
  tone: Tone,
  edge = 2,
) {
  const end = line[line.length - 1],
    tip = width(1) / 2;
  g.fillStyle(tone.ink, 1)
    .fillPoints(
      band(line, (k) => width(k) + edge * 2),
      true,
    )
    .fillCircle(end.x, end.y, tip + edge);
  g.fillStyle(tone.base, 1)
    .fillPoints(band(line, width), true)
    .fillCircle(end.x, end.y, tip);
  // Its lit side, a third as wide.
  g.fillStyle(tone.light, 0.6).fillPoints(
    band(
      line.map((p, i) => {
        const w = width(i / (line.length - 1));
        return { x: p.x - w * 0.14, y: p.y - w * 0.16 };
      }),
      (k) => width(k) * 0.34,
    ),
    true,
  );
}

/** Part of an ellipse as points, `from` to `to` (radians). */
export function arcOf(
  x: number,
  y: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps = 14,
): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const w = from + ((to - from) * i) / steps;
    return { x: x + Math.cos(w) * rx, y: y + Math.sin(w) * ry };
  });
}

/** A star of `points` arms. */
export function star(
  x: number,
  y: number,
  r: number,
  inner = 0.45,
  points = 5,
  turn = -Math.PI / 2,
): Pt[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const w = turn + (i * Math.PI) / points,
      k = i % 2 ? r * inner : r;
    return { x: x + Math.cos(w) * k, y: y + Math.sin(w) * k };
  });
}

/** A crescent moon, open to the upper right. */
export const crescent = (x: number, y: number, r: number, turn = 0): Pt[] => [
  ...arcOf(x, y, r, r, 0.55 + turn, 5.05 + turn, 18),
  ...arcOf(
    x + Math.cos(turn - 0.35) * r * 0.42,
    y + Math.sin(turn - 0.35) * r * 0.42,
    r * 0.78,
    r * 0.78,
    4.75 + turn,
    0.85 + turn,
    14,
  ),
];
