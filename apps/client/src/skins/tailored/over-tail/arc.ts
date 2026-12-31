type Point = [number, number];
type Curve = [Point, Point, Point, Point];

/** Angle from one direction to another, with its sign. */
const between = ([ax, ay]: Point, [bx, by]: Point) =>
  Math.atan2(ax * by - ay * bx, ax * bx + ay * by);

/**
 * An arc of an SVG path ("A") as curves, a quarter turn at most each: its
 * center worked out from its two ends as the SVG specification does (F.6.5).
 */
export function arcCurves(
  from: Point,
  [wide, high, tilt, large, sweep]: readonly number[],
  to: Point,
): Curve[] {
  let rx = Math.abs(wide!),
    ry = Math.abs(high!);
  if (from[0] === to[0] && from[1] === to[1]) return [];
  if (!rx || !ry) return [[from, from, to, to]];
  const turn = (tilt! * Math.PI) / 180,
    [cos, sin] = [Math.cos(turn), Math.sin(turn)],
    [dx, dy] = [(from[0] - to[0]) / 2, (from[1] - to[1]) / 2],
    [x, y] = [cos * dx + sin * dy, cos * dy - sin * dx];
  // Radii too small to reach from end to end grow until they do.
  const short = Math.sqrt((x / rx) ** 2 + (y / ry) ** 2);
  if (short > 1) [rx, ry] = [rx * short, ry * short];
  const over = (rx * y) ** 2 + (ry * x) ** 2,
    off =
      Math.sqrt(Math.max(0, (rx * ry) ** 2 / over - 1)) *
      (!!large === !!sweep ? -1 : 1),
    [cx, cy] = [(off * rx * y) / ry, (-off * ry * x) / rx];
  const start: Point = [(x - cx) / rx, (y - cy) / ry],
    end: Point = [(-x - cx) / rx, (-y - cy) / ry];
  let angle = between(start, end);
  if (sweep && angle < 0) angle += 2 * Math.PI;
  if (!sweep && angle > 0) angle -= 2 * Math.PI;
  const first = Math.atan2(start[1], start[0]),
    count = Math.ceil(Math.abs(angle) / (Math.PI / 2) - 1e-9),
    step = angle / count,
    reach = (4 / 3) * Math.tan(step / 4),
    middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  /** A place on the unit circle, put on the ellipse. */
  const placed = (u: number, v: number): Point => {
    const [px, py] = [cx + rx * u, cy + ry * v];
    return [middle[0] + cos * px - sin * py, middle[1] + sin * px + cos * py];
  };
  return Array.from({ length: count }, (_, i) => {
    const [a, b] = [first + i * step, first + (i + 1) * step],
      [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
    return [
      placed(ca, sa),
      placed(ca - reach * sa, sa + reach * ca),
      placed(cb + reach * sb, sb - reach * cb),
      placed(cb, sb),
    ];
  });
}
