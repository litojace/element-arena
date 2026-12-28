// A small cat of wet ink at a run, facing right: one stroke of a brush for each
// limb, all of one ink.
type Pen = CanvasRenderingContext2D;
/** Each stroke: how thick, then the places it runs through. */
const STROKES: [number, ...[number, number][]][] = [
  // Its tail, its far legs, its body, its near legs, its head.
  [0.13, [-0.5, -0.2], [-0.95, -0.28], [-1.3, -0.72]],
  [0.18, [0.3, 0], [0.62, 0.14], [0.86, 0.36]],
  [0.18, [-0.4, 0], [-0.62, 0.2], [-0.62, 0.46]],
  [0.5, [-0.42, -0.1], [0, -0.2], [0.4, -0.14]],
  [0.2, [0.36, 0], [0.8, 0.06], [1.14, 0.2]],
  [0.2, [-0.46, 0], [-0.86, 0.1], [-1.14, 0.36]],
  [0.62, [0.74, -0.4], [0.76, -0.4], [0.78, -0.4]],
];
const EARS = [
  [0.45, -0.52, 0.48, -1.0, 0.76, -0.68],
  [0.78, -0.68, 1.06, -1.0, 1.08, -0.5],
] as const;
const EDGE = 0.07;
export function runningCat(
  c: Pen,
  { x, y }: { x: number; y: number },
  size: number,
  lean: number,
  way: 1 | -1,
) {
  c.save();
  c.translate(x, y);
  c.scale(size * way, size);
  c.rotate(lean);
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const [color, wider] of [
    ["#0a0620", EDGE * 2],
    ["#1d1050", 0],
  ] as const) {
    c.strokeStyle = c.fillStyle = color;
    for (const [thick, from, bend, to] of STROKES) {
      c.lineWidth = thick + wider;
      c.beginPath();
      c.moveTo(...from);
      c.quadraticCurveTo(...bend, ...to);
      c.stroke();
    }
    for (const [ax, ay, bx, by, cx, cy] of EARS) {
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(bx, by);
      c.lineTo(cx, cy);
      c.closePath();
      c.lineWidth = wider;
      if (wider) c.stroke();
      c.fill();
    }
  }
  // The wet along its back, and two gold eyes.
  c.strokeStyle = "rgb(150 130 240 / 0.8)";
  c.lineWidth = 0.05;
  c.beginPath();
  c.moveTo(-0.42, -0.24);
  c.quadraticCurveTo(0, -0.36, 0.34, -0.28);
  c.stroke();
  c.fillStyle = "#ffc83a";
  for (const ex of [0.74, 0.95]) {
    c.beginPath();
    c.ellipse(ex, -0.4, 0.075, 0.1, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
