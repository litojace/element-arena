/** The outline round a few points. */
export interface Spot {
  x: number;
  y: number;
}
const leftOf = (a: Spot, b: Spot, p: Spot) =>
  (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
/** Those on the outside, one after the other round it. */
export function hullOf(points: readonly Spot[]): Spot[] {
  const all = [...points].sort((a, b) => a.x - b.x || a.y - b.y),
    half = (row: readonly Spot[]) => {
      const kept: Spot[] = [];
      for (const p of row) {
        while (kept.length > 1 && leftOf(kept.at(-2)!, kept.at(-1)!, p) <= 0)
          kept.pop();
        kept.push(p);
      }
      return kept.slice(0, -1);
    };
  return [...half(all), ...half(all.reverse())];
}
