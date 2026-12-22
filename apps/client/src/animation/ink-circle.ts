/** The circle round a posed fighter's parts (rig.ts `inkCircle`). */
export interface InkCircle {
  x: number;
  y: number;
  r: number;
}
/** A posed fighter's head: the circle round it, where its mouth is and how
 * far it has turned (rad, clockwise). */
export interface PosedHead extends InkCircle {
  mouth: { x: number; y: number };
  turn: number;
}
/** A part's picture: its joint, its box round the joint, its turn (rad). */
export interface RotatedBox {
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  turn: number;
}
/**
 * Where a part's drawing can reach in its box, as shares of it: the drawings
 * are round, so a box's very corners are empty.
 */
const CORNER = 0.16;
const RIM: readonly [number, number][] = [
  [CORNER, 0],
  [1 - CORNER, 0],
  [1, CORNER],
  [1, 1 - CORNER],
  [1 - CORNER, 1],
  [CORNER, 1],
  [0, 1 - CORNER],
  [0, CORNER],
];

/** A box's corners as drawn: cut, and turned about its joint. */
function rimOf(b: RotatedBox) {
  const c = Math.cos(b.turn),
    s = Math.sin(b.turn);
  return RIM.map(([u, v]) => {
    const px = b.left + b.width * u,
      py = b.top + b.height * v;
    return { x: b.x + px * c - py * s, y: b.y + px * s + py * c };
  });
}

/**
 * How far the boxes reach from `from`, in `steps` even directions (the first
 * to the right, then clockwise on screen): a pose's measured outline.
 */
export function reachRound(
  boxes: readonly RotatedBox[],
  from: { x: number; y: number },
  steps: number,
): number[] {
  const rims = boxes.map(rimOf);
  return Array.from({ length: steps }, (_, i) => {
    const dx = Math.cos((i / steps) * Math.PI * 2),
      dy = Math.sin((i / steps) * Math.PI * 2);
    let far = 0;
    for (const rim of rims)
      rim.forEach((p, j) => {
        // Where the ray from + t (dx, dy) crosses the side p → q.
        const q = rim[(j + 1) % rim.length],
          ex = q.x - p.x,
          ey = q.y - p.y,
          cross = dx * ey - dy * ex;
        if (Math.abs(cross) < 1e-9) return;
        const px = p.x - from.x,
          py = p.y - from.y,
          t = (px * ey - py * ex) / cross,
          along = (px * dy - py * dx) / cross;
        if (along >= 0 && along <= 1) far = Math.max(far, t);
      });
    return far;
  });
}

/** The circle that holds every box, near the smallest there is. */
export function circleRound(boxes: readonly RotatedBox[]): InkCircle {
  const pts = boxes.flatMap(rimOf);
  if (!pts.length) return { x: 0, y: 0, r: 0 };
  // Ritter's circle: from two far points, grown to take in each one left out.
  const far = (p: { x: number; y: number }) =>
    pts.reduce((a, b) =>
      Math.hypot(b.x - p.x, b.y - p.y) > Math.hypot(a.x - p.x, a.y - p.y)
        ? b
        : a,
    );
  const a = far(pts[0]),
    b = far(a);
  let x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2,
    r = Math.hypot(a.x - b.x, a.y - b.y) / 2;
  for (const p of pts) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= r) continue;
    const grown = (r + d) / 2,
      k = (grown - r) / d;
    x += (p.x - x) * k;
    y += (p.y - y) * k;
    r = grown;
  }
  return { x, y, r };
}
