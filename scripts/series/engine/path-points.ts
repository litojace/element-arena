/** Points along a closed drawn line of "M", "L" and "Q" steps, close enough
 *  to bend it. */
export interface Point {
  x: number;
  y: number;
}
/** So many to a curve or a straight step. */
export const STEPS = 16;

export function pathPoints(d: string): Point[] {
  const points: Point[] = [];
  let start: Point | undefined;
  const lineTo = (to: Point) => {
    const from = points.at(-1)!;
    for (let i = 1; i <= STEPS; i++) {
      const k = i / STEPS;
      points.push({
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k,
      });
    }
  };
  for (const [, step, told] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (told.match(/-?[\d.]+/g) ?? []).map(Number);
    if (step === "M") points.push((start = { x: n[0], y: n[1] }));
    else if (step === "L")
      for (let i = 0; i < n.length; i += 2) lineTo({ x: n[i], y: n[i + 1] });
    else if (step === "Q")
      for (let at = 0; at < n.length; at += 4) {
        const from = points.at(-1)!;
        for (let i = 1; i <= STEPS; i++) {
          const k = i / STEPS,
            [a, b, c] = [(1 - k) ** 2, 2 * k * (1 - k), k ** 2];
          points.push({
            x: a * from.x + b * n[at] + c * n[at + 2],
            y: a * from.y + b * n[at + 1] + c * n[at + 3],
          });
        }
      }
    else if (step === "Z") lineTo(start!);
    else throw new Error(`path-points.ts knows no step "${step}" (${d})`);
  }
  return points;
}
