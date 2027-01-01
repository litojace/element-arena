/**
 * A four-point star, whole: one arm turned four times about the middle, so
 * every point is as sharp as the next. Hand-written stars came out with two
 * flat ends (owner, 31 Dec 2026).
 */

/** Its outline round 0,0: points at `r`, the hollows between them at `waist`. */
export function starPath(r: number, waist: number) {
  const n = (v: number) => String(+v.toFixed(2));
  const turn = ([x, y]: number[], quarter: number) => {
    for (let i = 0; i < quarter; i++) [x, y] = [-y, x];
    return `${n(x)} ${n(y)}`;
  };
  const arm = (q: number) =>
    `Q${turn([waist, -waist], q)} ${turn([0, -r], q + 1)}`;
  return `M${turn([0, -r], 0)}${[0, 1, 2, 3].map(arm).join("")}Z`;
}

/**
 * The star with its edge under it, a larger star and not a stroke: a stroke's
 * corners are rounded or cut at points this narrow.
 */
export const sparkStar = (cls: string) =>
  `<svg class="${cls}" viewBox="-12 -12 24 24" aria-hidden="true"><path class="spark-edge" d="${starPath(12, 3.4)}"/><path d="${starPath(9, 1.7)}"/></svg>`;
