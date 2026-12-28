// The spark in the gap: a star of light with a white heart, gold on Fizz's
// side and blue on Crackle's.
import type { See, Vec } from "../../poster";

/** Its rays: which way, how long, in scene units. */
const RAYS: [number, number][] = [
  [90, 2.5],
  [270, 2.2],
  [38, 1.05],
  [142, 1.0],
  [218, 1.1],
  [322, 0.95],
  [64, 0.6],
  [118, 0.7],
  [244, 0.62],
  [296, 0.7],
];
/** From here on, in scene units, a jump has the whole star. */
const WIDE_LEAP = 1.7;
/** A repeatable -1 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 57.3 + 8.1) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
/** `jumps`: from each prong to its slot. The star is in the middle of them all. */
export function spark(c: CanvasRenderingContext2D, see: See, jumps: Vec[][]) {
  const ends = jumps.flat().map(see),
    middle = (of: (end: ReturnType<See>) => number) =>
      ends.reduce((sum, end) => sum + of(end), 0) / ends.length,
    [x, y] = [middle((e) => e.x), middle((e) => e.y)],
    // A small gap has a small star: the slots stay in sight.
    leap = Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y),
    unit = Math.min(ends[0].unit, leap / WIDE_LEAP),
    halo = (r: number, stops: [number, string][]) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r * unit);
      for (const [at, color] of stops) g.addColorStop(at, color);
      c.fillStyle = g;
      c.fillRect(x - r * unit, y - r * unit, 2 * r * unit, 2 * r * unit);
    };
  c.save();
  c.globalCompositeOperation = "screen";
  halo(2.6, [
    [0, "rgb(255 246 214 / 0.75)"],
    [0.25, "rgb(255 236 190 / 0.28)"],
    [1, "rgb(160 190 255 / 0)"],
  ]);
  for (const [turn, long] of RAYS) {
    c.save();
    c.translate(x, y);
    c.rotate((-turn * Math.PI) / 180);
    const ray = c.createLinearGradient(0, 0, long * unit, 0);
    ray.addColorStop(0, "rgb(255 255 248 / 1)");
    ray.addColorStop(
      0.35,
      turn > 90 && turn < 270
        ? "rgb(255 220 130 / 0.75)"
        : "rgb(170 214 255 / 0.75)",
    );
    ray.addColorStop(1, "rgb(255 255 255 / 0)");
    c.fillStyle = ray;
    c.beginPath();
    c.moveTo(0, -0.07 * unit);
    c.quadraticCurveTo(long * 0.2 * unit, -0.02 * unit, long * unit, 0);
    c.quadraticCurveTo(long * 0.2 * unit, 0.02 * unit, 0, 0.07 * unit);
    c.fill();
    c.restore();
  }
  // An arc from each prong to its slot: it can't wait.
  c.lineJoin = "round";
  c.lineCap = "round";
  jumps.forEach(([prong, slot], side) => {
    const [a, b] = [see(prong), see(slot)],
      arc = new Path2D();
    for (let i = 0; i <= 7; i++) {
      const k = i / 7,
        // Bowed away from its twin, with a jag at each joint.
        bow =
          Math.sin(k * Math.PI) *
          ((side ? 0.12 : -0.12) + 0.13 * dice(i + side * 9));
      arc.lineTo(
        a.x + (b.x - a.x) * k - (b.y - a.y) * bow,
        a.y + (b.y - a.y) * k + (b.x - a.x) * bow,
      );
    }
    const own = c.createLinearGradient(a.x, a.y, b.x, b.y);
    own.addColorStop(0, "#ffc94a");
    own.addColorStop(0.5, "#fff6d8");
    own.addColorStop(1, "#6fc2ff");
    c.strokeStyle = own;
    c.lineWidth = 0.085 * unit;
    c.stroke(arc);
    c.strokeStyle = "#fffdf2";
    c.lineWidth = 0.035 * unit;
    c.stroke(arc);
  });
  halo(0.36, [
    [0, "rgb(255 255 255 / 1)"],
    [0.45, "rgb(255 255 250 / 0.95)"],
    [1, "rgb(255 240 200 / 0)"],
  ]);
  c.restore();
}
