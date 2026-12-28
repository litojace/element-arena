import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A skewer of sugared hawthorns: red berries, each under a clear hard glaze. */
export const tanghulu = (
  k: Kit,
  name: string,
  {
    foot,
    tip,
    berries,
    r,
    ink,
  }: { foot: Pt; tip: Pt; berries: number; r: number; ink: string },
) => {
  const long = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]),
    [ux, uy] = [(tip[0] - foot[0]) / long, (tip[1] - foot[1]) / long],
    d = `M${foot.join(" ")}L${tip.join(" ")}`,
    n = (v: number) => +v.toFixed(1);
  const berry = (_: unknown, i: number) => {
    const back = r * (1 + i * 1.72),
      x = n(tip[0] - ux * back),
      y = n(tip[1] - uy * back);
    return (
      dot(x, y, r + 1, r + 1, ink) +
      dot(
        x,
        y,
        r - 0.1,
        r - 0.1,
        k.radial(
          `${name}${i}`,
          [x - r * 0.3, y - r * 0.4, r * 1.5],
          [
            [0, "#ff7a5c"],
            [0.5, "#dd2527"],
            [1, "#85101c"],
          ],
        ),
      ) +
      dot(n(x - r * 0.34), n(y - r * 0.42), n(r * 0.3), n(r * 0.24), "#ffffff")
    );
  };
  return (
    line(d, ink, 3.4) +
    line(d, "#ecd29a", 1.7) +
    Array.from({ length: berries }, berry).reverse().join("")
  );
};
