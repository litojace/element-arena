import { dot, line, path, ribbon, type Pt } from "./kit";

/** What grows on the cast's nature champions: flowers, leaves, a fern. */

/** One flower of the meadow. */
export const flower = (x: number, y: number, petal: string, r = 2.6) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i * 2 * Math.PI) / 5;
      return dot(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        r * 0.86,
        r * 0.86,
        petal,
      );
    })
    .join("") + dot(x, y, r * 0.62, r * 0.62, "#fff3a0");

/** A leaf's own colors: its blade and the vein down it. */
export interface LeafTones {
  blade: string;
  vein: string;
}
/** A leaf from its stalk to its point, `half` wide each side at its belly. */
export function leaf(
  [x, y]: Pt,
  [tx, ty]: Pt,
  half: number,
  { blade, vein }: LeafTones,
) {
  const dx = tx - x,
    dy = ty - y,
    len = Math.hypot(dx, dy) || 1,
    [nx, ny] = [(-dy / len) * half * 2, (dx / len) * half * 2];
  const at = (along: number, out = 0) =>
    `${(x + dx * along + nx * out).toFixed(1)} ${(y + dy * along + ny * out).toFixed(1)}`;
  return (
    path(
      `M${at(0)}C${at(0.12, 0.95)} ${at(0.64, 0.36)} ${at(1)}C${at(0.64, -0.36)} ${at(0.12, -0.95)} ${at(0)}Z`,
      blade,
      ' data-mark="scale"',
    ) + line(`M${at(0.2)}L${at(0.78)}`, vein, 1.5, 0.75)
  );
}

/** A young fern that has not unrolled: its stem ends in a curl. */
export const fiddlehead = (x: number, y: number, light: string, ink: string) =>
  path(
    ribbon([
      [x, y, 3.4],
      [x - 3, y - 8, 3],
      [x, y - 15, 2.8],
      [x + 8, y - 18, 2.7],
      [x + 13, y - 12, 2.5],
      [x + 9, y - 7, 2.1],
      [x + 5, y - 10, 1.4],
    ]),
    light,
    ' stroke-width="1.6"',
  ) +
  line(
    `M${x - 2} ${y - 4}Q${x - 3} ${y - 10} ${x + 1} ${y - 14}`,
    ink,
    1.2,
    0.35,
  );
