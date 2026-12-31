import { dot, line } from "../../../../champion-redesign/kit";

/** A plum blossom round (0, 0): five round petals and its yellow stamens. */
export const plumBlossom = (
  r: number,
  { petal, edge }: { petal: string; edge: string },
) => {
  const around = (reach: number, half = 0) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = ((i + half) * 2 * Math.PI) / 5 - Math.PI / 2;
      return [
        +(Math.cos(a) * reach).toFixed(1),
        +(Math.sin(a) * reach).toFixed(1),
      ] as const;
    });
  const petals = around(r * 0.58),
    size = +(r * 0.5).toFixed(1);
  return (
    petals.map(([x, y]) => dot(x, y, size + 0.7, size + 0.7, edge)).join("") +
    petals.map(([x, y]) => dot(x, y, size, size, petal)).join("") +
    line(
      around(r * 0.52)
        .map(([x, y]) => `M0 0L${x} ${y}`)
        .join(""),
      edge,
      0.8,
      0.8,
    ) +
    dot(0, 0, +(r * 0.24).toFixed(1), +(r * 0.24).toFixed(1), "#ffd84f")
  );
};
