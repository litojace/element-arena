import { line, path, type Pt } from "../../../../champion-redesign/kit";
import { sampled } from "../../folds";

/** Laurel leaves bound along a run, two by two, their tips toward its end. */
export const laurel = (
  run: readonly Pt[],
  count: number,
  size: number,
  { ink, leaf, light, deep }: Record<"ink" | "leaf" | "light" | "deep", string>,
) => {
  const places = sampled(run, count);
  const one = (x: number, y: number, turn: number, tone: string) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)}) scale(${size})">${path("M-2 0Q3 -6.4 13 -1Q15 0 13 1Q3 5 -2 0Z", tone, ' stroke-width="1.7"')}${line("M0 0Q6 -1.4 11.6 0", light, 1.1, 0.85)}</g>`;
  return (
    line(
      places.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(""),
      ink,
      3,
    ) +
    places
      .map(([x, y], i) => {
        const [ax, ay] = places[Math.max(0, i - 1)],
          [bx, by] = places[Math.min(count - 1, i + 1)],
          way = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
        return (
          one(x, y, way - 42, deep) +
          one(x, y, way + 42, leaf) +
          (i % 2 ? one(x, y, way, leaf) : "")
        );
      })
      .join("")
  );
};
