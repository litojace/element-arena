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

/** A crescent moon's two edges from its lower tip to its upper one, open to
 * the upper right: outside, and inside. */
function crescentEdges(x: number, y: number, r: number, turn: number) {
  const cut = turn - 0.35;
  return {
    outer: arcOf(x, y, r, r, 0.55 + turn, 5.05 + turn, 18),
    inner: arcOf(
      x + Math.cos(cut) * r * 0.42,
      y + Math.sin(cut) * r * 0.42,
      r * 0.78,
      r * 0.78,
      0.85 + turn,
      4.75 + turn,
      18,
    ),
  };
}
/** A crescent moon, open to the upper right. */
export function crescent(x: number, y: number, r: number, turn = 0): Pt[] {
  const { outer, inner } = crescentEdges(x, y, r, turn);
  return [...outer, ...inner.reverse()];
}
/** A crescent as a solid form. `form` would shade it past its inner edge:
 * a shape shrunk about its middle leaves one that is hollow there. */
export function moon(
  g: G,
  x: number,
  y: number,
  r: number,
  tone: Tone,
  line = 1.8,
  turn = 0,
) {
  const { outer, inner } = crescentEdges(x, y, r, turn),
    whole = [...outer, ...[...inner].reverse()];
  /** How far each point of its back faces the light, up and to the left. */
  const lit = outer.map((p) => ((x - p.x) * 0.6 + (y - p.y) * 0.8) / r);
  /** The part of it that is at least `least` lit, from `near` to `far` of
   * the way in (0..1), clear of its tips. */
  const part = (near: (lit: number) => number, far: number, least: number) => {
    const along = outer
      .map((_, i) => i)
      .slice(1, -1)
      .filter((i) => lit[i] >= least);
    const across = (i: number, k: number): Pt => ({
      x: outer[i].x + (inner[i].x - outer[i].x) * k,
      y: outer[i].y + (inner[i].y - outer[i].y) * k,
    });
    return [
      ...along.map((i) => across(i, near(lit[i]))),
      ...along.reverse().map((i) => across(i, far)),
    ];
  };
  g.fillStyle(tone.dark, 1).fillPoints(whole, true);
  g.fillStyle(tone.base, 1);
  g.fillPoints(
    part((k) => 0.4 * Math.max(0, -k), 1, -1),
    true,
  );
  g.fillStyle(tone.light, 0.35);
  g.fillPoints(
    part(() => 0.12, 0.72, 0.35),
    true,
  );
  g.fillPoints(
    part(() => 0.2, 0.52, 0.7),
    true,
  );
  if (line > 0) g.lineStyle(line, tone.ink, 1).strokePoints(whole, true, true);
}
