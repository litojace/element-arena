/**
 * Voltkit's electricity for the film, the matter of the game's own Spark Dart
 * (skill-fx/voltkit/spark-dart.ts, fx-bits/current.ts): threads of current, the
 * charge that gathers over it, and the small cut bolt, gold round a
 * white-hot heart, with its streak. In the picture's own pixels.
 */
import {
  boltTones,
  currentLine,
} from "../../../../../apps/client/src/fx-bits/current";
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp, ease } from "../../../engine/time";

export interface Point {
  x: number;
  y: number;
}
type C = CanvasRenderingContext2D;
const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`,
  GOLD = 0xffd23f;
const TONES = boltTones(GOLD),
  INK = "#3b2a08",
  /** The ball's own light: the only blue in it. */
  ORB = "164, 232, 255";

/** A soft round light. */
export function glow(c: C, at: Point, r: number, color: string, power: number) {
  if (power <= 0 || r <= 0) return;
  const g = c.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
  g.addColorStop(0, `rgba(${color}, ${power})`);
  g.addColorStop(0.35, `rgba(${color}, ${power * 0.42})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(at.x - r, at.y - r, 2 * r, 2 * r);
  c.restore();
}
interface Thread {
  t: number;
  seed: number;
  wide: number;
  /** How far a kink strays, and how long one is, in pixels. */
  stray: number;
  step: number;
  alpha?: number;
  color?: string;
}
/** One thread of current that crawls from one place to another. */
export function drawThread(
  c: C,
  from: Point,
  to: Point,
  { t, seed, wide, stray, step, alpha = 1, color = hex(TONES.body) }: Thread,
) {
  if (alpha <= 0.02) return;
  const line = currentLine(from, to, { now: t * 1000, seed, step, stray });
  c.save();
  Object.assign(c, { lineJoin: "miter", lineCap: "round" });
  c.beginPath();
  for (const { x, y } of line) c.lineTo(x, y);
  for (const [w, style, a] of [
    [wide * 5, color, 0.16],
    [wide * 1.9, INK, 0.45],
    [wide * 1.25, color, 1],
    [wide * 0.55, "#fffdf0", 1],
  ] as const) {
    c.globalAlpha = a * alpha;
    c.lineWidth = w;
    c.strokeStyle = style;
    c.stroke();
  }
  c.restore();
}
/** It gathers: `k` from nothing, 0, to as much as the orb can hold, 1. `up`:
 *  the way the current comes, from the tail's root to the orb. */
export function drawCharge(
  c: C,
  up: readonly Point[],
  size: number,
  t: number,
  k: number,
) {
  if (k <= 0) return;
  const orb = up[up.length - 1],
    r = size * (0.055 + 0.05 * k),
    trembles = 1 + 0.06 * Math.sin(t * 41) * k;
  glow(c, orb, size * (0.25 + 0.45 * k), ORB, 0.75 * k * trembles);
  glow(c, orb, size * 0.2 * k, "255, 236, 150", 0.8 * k);
  for (let i = 1; i < up.length; i++)
    drawThread(c, up[i - 1], up[i], {
      ...{ t, seed: 3 + i * 5, wide: size * 0.008, stray: size * 0.022 },
      ...{ step: size * 0.05, alpha: ease(k, 0, 0.5) },
    });
  // Out of the air into it, from a little nearer each time.
  const luck = rng(77);
  for (let i = 0; i < 7; i++) {
    const way = (i / 7) * Math.PI * 2 + luck(),
      beat = (t * (2.1 + luck()) + luck()) % 1,
      far = r * (1.2 + 2.6 * (1 - beat) * (0.6 + luck() * 0.6));
    drawThread(
      c,
      { x: orb.x + Math.cos(way) * far, y: orb.y + Math.sin(way) * far },
      {
        x: orb.x + Math.cos(way) * r * 0.9,
        y: orb.y + Math.sin(way) * r * 0.9,
      },
      {
        ...{ t, seed: 40 + i * 9, wide: size * 0.006, stray: size * 0.016 },
        ...{ step: size * 0.035, alpha: k * Math.sin(Math.PI * beat) },
        color: i % 2 ? hex(TONES.body) : `rgb(${ORB})`,
      },
    );
  }
  // The ball itself: light with no edge, white in its middle.
  c.save();
  const g = c.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r * trembles);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.5, "rgba(240, 253, 255, 1)");
  g.addColorStop(0.72, "rgba(120, 214, 245, .95)");
  g.addColorStop(1, "rgba(60, 170, 225, 0)");
  c.fillStyle = g;
  c.globalAlpha = ease(k, 0, 0.25);
  c.beginPath();
  c.arc(orb.x, orb.y, r * trembles, 0, 7);
  c.fill();
  c.restore();
}

/** The game's bolt, 1 long and pointing right (skill-fx/voltkit/bolt.ts). */
const TAIL = [-0.5, -0.05],
  NOSE = [0.5, 0.05],
  OVER = [
    [0.02, -0.5],
    [0.1, -0.1],
  ],
  UNDER = [
    [-0.02, 0.5],
    [-0.1, 0.1],
  ];
export interface CutBolt extends Point {
  angle: number;
  long: number;
  /** Across; below 0 it is seen from its other side. */
  wide: number;
  heart?: number;
  alpha?: number;
}
export function drawCutBolt(
  c: C,
  { x, y, angle, long, wide, heart = 0, alpha = 1 }: CutBolt,
) {
  if (alpha <= 0.02) return;
  const path = (points: readonly number[][], kx = 1, ky = 1) => {
    c.beginPath();
    for (const [px, py] of points) c.lineTo(px * long * kx, py * wide * ky);
    c.closePath();
  };
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalAlpha = alpha;
  c.lineJoin = "round";
  path([TAIL, ...OVER, NOSE, ...UNDER]);
  Object.assign(c, { strokeStyle: INK, lineWidth: Math.max(3, long * 0.07) });
  c.stroke();
  c.fillStyle = hex(TONES.body);
  c.fill();
  path([TAIL, ...OVER]);
  c.fillStyle = hex(TONES.lit);
  c.fill();
  path([NOSE, ...UNDER]);
  c.fillStyle = hex(TONES.shade);
  c.fill();
  if (heart) {
    c.globalAlpha = heart * alpha;
    path([TAIL, ...OVER, NOSE, ...UNDER], 0.7, 0.5);
    c.fillStyle = "#ffffff";
    c.fill();
  }
  c.restore();
}
/** The dart on its straight way, `long` its own length: a streak to a point,
 *  thin branches off it, sparks, and light. `flown`: pixels since it left. */
export function drawDart(
  c: C,
  head: Point,
  angle: number,
  long: number,
  t: number,
  flown: number,
) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    back = (far: number, aside = 0): Point => ({
      x: head.x - cos * far - sin * aside,
      y: head.y - sin * far + cos * aside,
    }),
    streak = Math.min(flown, long * 3.4);
  glow(c, head, long * 1.9, "255, 214, 92", 0.75);
  glow(c, back(streak * 0.45), long * 1.1, "255, 214, 92", 0.4);
  c.save();
  for (const [half, color, alpha] of [
    [
      long * 0.17,
      `${TONES.body >> 16}, ${(TONES.body >> 8) & 255}, ${TONES.body & 255}`,
      0.85,
    ],
    [long * 0.075, "255, 255, 255", 0.98],
  ] as const) {
    const end = back(streak),
      g = c.createLinearGradient(head.x, head.y, end.x, end.y);
    g.addColorStop(0, `rgba(${color}, ${alpha})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    c.fillStyle = g;
    c.beginPath();
    for (const { x, y } of [back(0, half), end, back(0, -half)]) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  c.restore();
  // Branches that leap off the streak and are left behind.
  for (let i = 0; i < 4; i++) {
    const far = streak * (0.16 + 0.2 * i),
      side = i % 2 ? 1 : -1;
    drawThread(
      c,
      back(far),
      back(far + long * 0.55, side * long * (0.42 - 0.06 * i)),
      {
        ...{ t, seed: 11 + i * 17, wide: long * 0.03, stray: long * 0.06 },
        ...{
          step: long * 0.17,
          alpha: clamp(flown / (long * 2)) * (0.9 - 0.18 * i),
        },
      },
    );
  }
  const turn = Math.cos(t * 16);
  drawCutBolt(c, {
    ...{ ...back(long * 0.15), angle, long, heart: 0.95 },
    wide: long * 0.56 * (turn < 0 ? -1 : 1) * (0.4 + 0.6 * Math.abs(turn)),
  });
}
/** The white-gold star of the hit, `k` from 0 to 1. */
export function drawHitStar(c: C, at: Point, size: number, k: number) {
  if (k <= 0 || k >= 1) return;
  const seen = ease(k, 0, 0.12) * (1 - ease(k, 0.35, 1)),
    out = size * (0.55 + 0.6 * ease(k, 0, 0.5));
  glow(c, at, out * 2.1, "255, 224, 130", 0.85 * seen);
  c.save();
  c.translate(at.x, at.y);
  c.rotate(-0.12);
  c.globalAlpha = seen;
  for (const [r, style] of [
    [1, hex(TONES.body)],
    [0.62, "#fffdf2"],
  ] as const) {
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const way = (i / 16) * Math.PI * 2,
        far = out * r * (i % 2 ? 0.34 : i % 4 ? 0.7 : 1);
      c.lineTo(Math.cos(way) * far, Math.sin(way) * far);
    }
    c.closePath();
    c.fillStyle = style;
    c.fill();
  }
  c.restore();
}
