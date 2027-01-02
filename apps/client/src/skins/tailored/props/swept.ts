import type { Pt } from "../../../champion-redesign/kit";

/** Points taken along each curve: enough that none shows a corner. */
const SAMPLES = 8;
const between = (points: readonly Pt[], t: number): Pt => {
  if (points.length === 1) return points[0]!;
  return between(
    points
      .slice(1)
      .map(([x, y], i): Pt => [
        points[i]![0] + (x - points[i]![0]) * t,
        points[i]![1] + (y - points[i]![1]) * t,
      ]),
    t,
  );
};
/** A closed outline (absolute M, L, Q, C and Z only) as points. */
const outlined = (d: string): Pt[] => {
  const run: Pt[] = [];
  for (const [, letter, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const numbers = (rest!.match(/-?[\d.]+/g) ?? []).map(Number);
    const points = Array.from({ length: numbers.length / 2 }, (_, i): Pt => [
      numbers[2 * i]!,
      numbers[2 * i + 1]!,
    ]);
    const each = letter === "Q" ? 2 : letter === "C" ? 3 : 1;
    if (!"MLQCZ".includes(letter!))
      throw new Error(`swept: cannot follow "${letter}" in the path "${d}"`);
    for (let i = 0; i < points.length; i += each) {
      const bend = points.slice(i, i + each);
      if (each === 1) run.push(bend[0]!);
      else {
        const from = run[run.length - 1]!;
        for (let s = 1; s <= SAMPLES; s++)
          run.push(between([from, ...bend], s / SAMPLES));
      }
    }
  }
  return run;
};
/** All one way round, so that laid over each other they never cancel out. */
const oneWay = (points: readonly Pt[]) => {
  const area = points.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length]!;
    return sum + x * nextY - nextX * y;
  }, 0);
  return area < 0 ? [...points].reverse() : points;
};
const closed = (points: readonly Pt[]) =>
  `M${oneWay(points)
    .map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`)
    .join("L")}Z`;

/** Everything a flat shape passes over when it is pushed `deep` to the right. */
export const swept = (d: string, deep: number) => {
  const near = outlined(d),
    pushed = ([x, y]: Pt): Pt => [x + deep, y];
  const sides = near.map((from, i) => {
    const to = near[(i + 1) % near.length]!;
    return closed([from, to, pushed(to), pushed(from)]);
  });
  return closed(near) + closed(near.map(pushed)) + sides.join("");
};
