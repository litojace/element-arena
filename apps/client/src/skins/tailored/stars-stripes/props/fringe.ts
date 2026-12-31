import { line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import { sampled } from "../../folds";

/**
 * Suede cut into long strips along an edge, hanging straight down side by
 * side: one piece of leather, its slits showing, each strip ending in a point.
 */
export const fringe = (
  run: readonly Pt[],
  { cloth, long, count }: { cloth: Fabric; long: number; count: number },
) => {
  const places = sampled(run, count + 1),
    at = (v: number) => v.toFixed(1);
  const [x0, y0] = places[0];
  let shape = `M${at(x0)} ${at(y0)}`,
    slits = "";
  places.slice(1).forEach(([x, y], i) => {
    const [px, py] = places[i],
      foot = (py + y) / 2 + long * (i % 2 ? 1 : 0.86);
    shape += `L${at(px + 0.3)} ${at(foot - 2.4)}L${at((px + x) / 2)} ${at(foot)}L${at(x - 0.3)} ${at(foot - 2.4)}L${at(x)} ${at(y + long * 0.55)}`;
    if (i) slits += `M${at(px)} ${at(py + 1)}V${at(py + long * 0.6)}`;
  });
  const [xn, yn] = places[count];
  return (
    path(`${shape}L${at(xn)} ${at(yn)}Z`, cloth.base) +
    line(slits, cloth.deep, 1.1) +
    line(
      places
        .slice(0, -1)
        .map(([x, y], i) => {
          const mid = (x + places[i + 1][0]) / 2;
          return `M${at(mid - 0.5)} ${at(y + 2.4)}V${at(y + long * 0.6)}`;
        })
        .join(""),
      cloth.light,
      0.9,
      0.7,
    )
  );
};
