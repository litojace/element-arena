// Snoozaku's hammock, cast like a fishing net: tied to both its horns, billowing
// up and out over our heads, a gold star at each point of its hem. The dreams
// lie on it, so the mesh is drawn over them.
import type { See, Vec } from "../../poster";
type Pen = CanvasRenderingContext2D;

const EDGE = "#24164f",
  ROPE = "#f1dfb8",
  LIT = "#fff8e2",
  GOLD = "#ffc63e",
  GOLD_EDGE = "#60300f";
/** How many meshes across, and from its horns to the hem. */
const ACROSS = 8,
  DOWN = 5;
export interface Cast {
  /** Where it is tied to each horn. */
  left: Vec;
  right: Vec;
  /** The hem's arch: its middle, and how far it reaches across and up. */
  hem: Vec;
  reach: [number, number];
  /** How high it billows between the two. */
  billow: number;
}
/** The place of the net `u` across it and `v` of the way to its hem. */
function placeOn(
  { left, right, hem, reach, billow }: Cast,
  u: number,
  v: number,
) {
  const a = Math.PI * (1.04 - 1.08 * u),
    tied = left.map((l, k) => l + (right[k] - l) * u) as Vec,
    out: Vec = [
      hem[0] + reach[0] * Math.cos(a),
      hem[1] + reach[1] * Math.sin(a),
      hem[2] + 0.5 * Math.sin(u * 11),
    ],
    k = v ** 0.85,
    // Between its horns it sags; further out the air is under it.
    sag = -0.9 * Math.sin(Math.PI * u) * (1 - v) ** 2,
    full =
      billow *
      Math.sin(Math.PI * v ** 0.8) *
      (0.5 + 0.5 * Math.sin(Math.PI * u));
  return tied.map(
    (t, i) => t + (out[i] - t) * k + (i === 1 ? sag + full : 0),
  ) as Vec;
}
function star(c: Pen, x: number, y: number, r: number, turned: number) {
  const points = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = turned + (i * Math.PI) / 5,
      far = i % 2 ? r * 0.5 : r;
    points.lineTo(x + Math.sin(a) * far, y - Math.cos(a) * far);
  }
  points.closePath();
  c.lineJoin = "round";
  c.lineWidth = r * 0.28;
  c.strokeStyle = GOLD_EDGE;
  c.stroke(points);
  c.fillStyle = GOLD;
  c.fill(points);
}
export function castNet(c: Pen, see: See, cast: Cast, thick: number) {
  type Rope = { x: number; y: number; w: number }[];
  const ropes: Rope[] = [],
    rope = (at: (k: number) => [number, number]) => {
      let run: Rope = [];
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const [u, v] = at(i / steps);
        if (u < 0 || u > 1 || v < 0 || v > 1) {
          if (run.length > 1) ropes.push(run);
          run = [];
          continue;
        }
        const { x, y, unit } = see(placeOn(cast, u, v));
        run.push({ x, y, w: thick * unit });
      }
      if (run.length > 1) ropes.push(run);
    };
  // Two sets of ropes that cross, then its two sides, its head and its hem.
  for (let i = -DOWN; i <= ACROSS + DOWN; i++)
    for (const side of [1, -1])
      rope((k) => [(i + side * k * DOWN) / ACROSS, k]);
  rope((k) => [0, k]);
  rope((k) => [1, k]);
  rope((k) => [k, 0]);
  rope((k) => [k, 1]);
  c.save();
  c.lineCap = "round";
  // Every edge first, so ropes that cross are one net.
  for (const [color, wide, up] of [
    [EDGE, 2.1, 0],
    [ROPE, 1, 0],
    [LIT, 0.36, -0.2],
  ] as const) {
    c.strokeStyle = color;
    for (const run of ropes)
      for (let i = 1; i < run.length; i++) {
        const [a, b] = [run[i - 1], run[i]];
        c.lineWidth = b.w * wide;
        c.beginPath();
        c.moveTo(a.x, a.y + a.w * up);
        c.lineTo(b.x, b.y + b.w * up);
        c.stroke();
      }
  }
  for (let i = 0; i <= ACROSS; i++) {
    const { x, y, unit } = see(placeOn(cast, i / ACROSS, 1));
    star(c, x, y, unit * 0.17, i * 0.7);
  }
  c.restore();
}
