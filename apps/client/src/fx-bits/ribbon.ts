import type { Pt } from "../ultimate-fx/solids";

/** The outline of a line `half` thick to each side: one shape, so that it
 * shows no joints when it is see-through. */
export function ribbon(line: readonly Pt[], half: number): Pt[] {
  const side = (s: 1 | -1) =>
    line.map((p, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return {
        x: p.x - ((b.y - a.y) / d) * half * s,
        y: p.y + ((b.x - a.x) / d) * half * s,
      };
    });
  return [...side(1), ...side(-1).reverse()];
}
