/** The edge of a puddle: round, but for where the ground is higher or lower. */
export interface Water {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
/** `grow` further out all round; `turned` for another puddle's shape. */
export function shoreOf({ x, y, rx, ry }: Water, grow = 0, turned = 0): Path2D {
  const path = new Path2D(),
    steps = 240;
  for (let i = 0; i < steps; i++) {
    const turn = (i / steps) * Math.PI * 2,
      at = turn + turned;
    const ragged =
      1 +
      0.09 * Math.sin(at * 3 + 1.2) +
      0.045 * Math.sin(at * 5 + 0.4) +
      0.018 * Math.sin(at * 11);
    path.lineTo(
      x + Math.cos(turn) * (rx * ragged + grow),
      y + Math.sin(turn) * (ry * ragged + grow * 0.6),
    );
  }
  path.closePath();
  return path;
}
