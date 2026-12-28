// A limb's outline on the screen, lit from the upper left.
import type { Node, Point } from "./limb";

/** Where the light comes from: the upper left. */
export const LIGHT = { x: -0.5, y: -0.86 };

/**
 * The outline of a tube round `line`, round at its root and at its tip (or cut
 * off there: "flat", where something covers its root). Each place is moved toward the light by `shift` of its size.
 */
export function tube(
  line: readonly (Node & { shift: number })[],
  tipped: boolean,
  root: "round" | "flat" = "round",
) {
  const left: Point[] = [],
    right: Point[] = [],
    ways = line.map((_, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)];
      return Math.atan2(b.y - a.y, b.x - a.x);
    }),
    at = ({ x, y, r, shift }: (typeof line)[number], way: number) => ({
      x: x + LIGHT.x * r * shift + Math.cos(way) * r,
      y: y + LIGHT.y * r * shift + Math.sin(way) * r,
    }),
    /** Half a turn round one end, from this side to the other. */
    end = (n: (typeof line)[number], way: number) =>
      Array.from({ length: 7 }, (_, i) =>
        at(n, way - Math.PI / 2 + ((i + 1) / 8) * Math.PI),
      );
  line.forEach((n, i) => {
    left.push(at(n, ways[i] - Math.PI / 2));
    right.unshift(at(n, ways[i] + Math.PI / 2));
  });
  const last = line.length - 1;
  return [
    ...left,
    ...(tipped ? end(line[last], ways[last]) : []),
    ...right,
    ...(root === "round" ? end(line[0], ways[0] + Math.PI) : []),
  ];
}
