// A soft limb an attack swings (Snoozaku's trunk, its nightcap): a middle line
// of even steps that never bends tighter than it is thick.
import { clamp } from "../kit/motion";

export interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** Half as wide as what it hits. */
  radius: number;
}
export interface Point {
  x: number;
  y: number;
}
/** A place on its middle line, on the screen, and how thick it is there. */
export interface Node extends Point {
  r: number;
  /** How far clear of the body it is: 0 is the body still, 1 all limb. */
  out: number;
}
export const NODES = 26;
/**
 * It is a limb, not a ribbon: no bend is tighter than so many times its half
 * width, or its inner side would cross itself.
 */
export const BENDS = 1.3;
export const turned = (angle: number) =>
  Math.atan2(Math.sin(angle), Math.cos(angle));
/** The same direction, by the turn nearest to `other`. */
export const nearest = (angle: number, other: number) =>
  other + turned(angle - other);

/**
 * The directions of a limb's steps, one after another: it leaves along `first`
 * and turns where `wants` says, never tighter than it can bend.
 */
export function limb(
  from: Point,
  first: number,
  step: number,
  thick: readonly number[],
  wants: (at: Point, s: number) => number,
) {
  let way = first,
    { x, y } = from;
  return Array.from({ length: NODES - 1 }, (_, i) => {
    const most = step / (BENDS * thick[i]);
    if (i) way += clamp(wants({ x, y }, i / (NODES - 1)) - way, -most, most);
    x += Math.cos(way) * step;
    y += Math.sin(way) * step;
    return way;
  });
}
/** Where a limb of these directions gets to. */
export function walk(from: Point, ways: readonly number[], step: number) {
  const places = [{ x: from.x, y: from.y }];
  for (const way of ways) {
    const { x, y } = places[places.length - 1];
    places.push({ x: x + Math.cos(way) * step, y: y + Math.sin(way) * step });
  }
  return places;
}
/** The same limb in `by` times as many places, on a curve through its own: no corner shows. */
export function finer(line: readonly Node[], by: number): Node[] {
  const at = (i: number) => line[clamp(i, 0, line.length - 1)];
  return line.flatMap((b, i) => {
    if (i === line.length - 1) return [b];
    const [a, c, d] = [at(i - 1), at(i + 1), at(i + 2)];
    return Array.from({ length: by }, (_, k) => {
      const u = k / by,
        on = (p: number, q: number, r: number, s: number) =>
          q +
          0.5 *
            u *
            (r -
              p +
              u * (2 * p - 5 * q + 4 * r - s + u * (3 * (q - r) + s - p)));
      return {
        x: on(a.x, b.x, c.x, d.x),
        y: on(a.y, b.y, c.y, d.y),
        r: b.r + (c.r - b.r) * u,
        out: b.out + (c.out - b.out) * u,
      };
    });
  });
}
