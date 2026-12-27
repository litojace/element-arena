import { dot, type Pt } from "../../../../champion-redesign/kit";

/** White fur along an edge: tufts side by side, lit from above, one ink line round them. */
export const furTrim = (
  run: readonly Pt[],
  {
    size,
    ink,
    fur = "#ffffff",
    shade,
  }: {
    size: number;
    ink: string;
    fur?: string;
    shade: string;
  },
) => {
  const tufts = run.flatMap(([x, y], i): Pt[] => {
    const next = run[i + 1];
    if (!next) return [[x, y]];
    const count = Math.max(
      1,
      Math.round(Math.hypot(next[0] - x, next[1] - y) / (size * 1.15)),
    );
    return Array.from({ length: count }, (_, j): Pt => [
      x + ((next[0] - x) * j) / count,
      y + ((next[1] - y) * j) / count,
    ]);
  });
  const all = (r: number, color: string, dy = 0) =>
    tufts
      .map(([x, y], i) => {
        const size = r * (i % 2 ? 0.92 : 1.06);
        return dot(x, y + dy, size, size, color);
      })
      .join("");
  return (
    all(size + 1.7, ink) + all(size, shade) + all(size * 0.8, fur, -size * 0.24)
  );
};
