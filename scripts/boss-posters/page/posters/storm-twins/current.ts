// The current that leaps from one umbrella's tip to the other's (canvas): one
// white-hot trunk with thin branches, its glow gold at Fizz's end and blue at
// Crackle's. No edge of its own: only light.
import type { See, Vec } from "../../poster";

type Spot = { x: number; y: number };
/** A repeatable -1 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 57.3 + 8.1) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
/** From the middle of a tip's ball to where the trunk leaves it, in scene units. */
const BALL = 0.13;
/** The trunk's joints: how far along it, how far aside (of the way), how wide (scene units). */
const TRUNK = [
  [0, 0, 0.09],
  [0.13, 0.1, 0.21],
  [0.24, -0.05, 0.25],
  [0.42, 0.1, 0.19],
  [0.55, -0.07, 0.27],
  [0.7, 0.06, 0.18],
  [0.84, -0.06, 0.25],
  [1, 0, 0.09],
] as const;
/** Branches: from which joint, which way (degrees off the trunk's own), how long, how wide. */
const BRANCHES = [
  { joint: 1, turn: -66, long: 1.05, wide: 0.085 },
  { joint: 2, turn: 74, long: 1.35, wide: 0.1 },
  { joint: 4, turn: -72, long: 1.2, wide: 0.1 },
  { joint: 5, turn: 78, long: 1.1, wide: 0.09 },
  { joint: 6, turn: -104, long: 0.8, wide: 0.075 },
] as const;
interface Joint extends Spot {
  wide: number;
}
function shapeOf(joints: Joint[]) {
  const left: Spot[] = [],
    right: Spot[] = [];
  joints.forEach(({ x, y, wide }, i) => {
    const from = joints[Math.max(0, i - 1)],
      to = joints[Math.min(joints.length - 1, i + 1)],
      long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
      nx = (-(to.y - from.y) / long) * (wide / 2),
      ny = ((to.x - from.x) / long) * (wide / 2);
    left.push({ x: x + nx, y: y + ny });
    right.unshift({ x: x - nx, y: y - ny });
  });
  const shape = new Path2D();
  for (const { x, y } of [...left, ...right]) shape.lineTo(x, y);
  shape.closePath();
  return shape;
}
/** Thinner and thinner, with a jag at each joint, to a point. */
function branch(
  from: Spot,
  way: number,
  long: number,
  wide: number,
  seed: number,
) {
  const many = 6;
  return Array.from({ length: many + 1 }, (_, i): Joint => {
    const k = i / many,
      aside = i ? long * 0.1 * dice(seed + i * 5.3) * (i % 2 ? 1 : -1) : 0;
    return {
      x: from.x + Math.cos(way) * long * k - Math.sin(way) * aside,
      y: from.y + Math.sin(way) * long * k + Math.cos(way) * aside,
      wide: wide * (1 - k * 0.94),
    };
  });
}
/** `tips`: the middles of the two balls. */
export function current(
  c: CanvasRenderingContext2D,
  see: See,
  tips: readonly [Vec, Vec],
) {
  const [p, q] = tips.map(see),
    unit = (p.unit + q.unit) / 2,
    way = Math.atan2(q.y - p.y, q.x - p.x),
    off = { x: Math.cos(way) * BALL * unit, y: Math.sin(way) * BALL * unit },
    a = { x: p.x + off.x, y: p.y + off.y },
    b = { x: q.x - off.x, y: q.y - off.y },
    trunk = TRUNK.map(([k, aside, wide]): Joint => ({
      x: a.x + (b.x - a.x) * k - (b.y - a.y) * aside,
      y: a.y + (b.y - a.y) * k + (b.x - a.x) * aside,
      wide: wide * unit,
    })),
    shapes = [
      shapeOf(trunk),
      ...BRANCHES.map(({ joint, turn, long, wide }, i) =>
        shapeOf(
          branch(
            trunk[joint],
            way + (turn * Math.PI) / 180,
            long * unit,
            wide * unit,
            20 + i * 9,
          ),
        ),
      ),
    ],
    glows = c.createLinearGradient(a.x, a.y, b.x, b.y);
  glows.addColorStop(0, "#ff9d14");
  glows.addColorStop(0.44, "#ffb93c");
  glows.addColorStop(0.56, "#4aa2ff");
  glows.addColorStop(1, "#1f78ff");
  c.save();
  c.globalCompositeOperation = "screen";
  // Wide and faint first, then close and strong.
  for (const [blur, grown] of [
    [0.42, 0.34],
    [0.16, 0.16],
    [0.06, 0.05],
  ]) {
    c.filter = `blur(${blur * unit}px)`;
    c.fillStyle = c.strokeStyle = glows;
    c.lineJoin = "round";
    c.lineWidth = grown * unit;
    for (const shape of shapes) {
      c.fill(shape);
      c.stroke(shape);
    }
  }
  c.restore();
  c.save();
  c.filter = `blur(${0.012 * unit}px)`;
  c.fillStyle = "#fffef6";
  for (const shape of shapes) c.fill(shape);
  c.restore();
  // Each ball takes it: a small bright star of its own color.
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [{ x, y }, color] of [
    [a, "255 206 110"],
    [b, "150 206 255"],
  ] as const) {
    const g = c.createRadialGradient(x, y, 0, x, y, 0.8 * unit);
    g.addColorStop(0, "rgb(255 255 250 / 1)");
    g.addColorStop(0.22, `rgb(${color} / 0.75)`);
    g.addColorStop(1, `rgb(${color} / 0)`);
    c.fillStyle = g;
    c.fillRect(x - unit, y - unit, 2 * unit, 2 * unit);
  }
  c.restore();
}
