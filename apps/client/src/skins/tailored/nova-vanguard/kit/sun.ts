import { dot, flat } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { lit } from "../../glow";

/** A small sun: short rays round a bright heart, at (0, 0). */
const rays = (count: number, inner: number, outer: number) =>
  `${Array.from({ length: count * 2 }, (_, i) => {
    const a = (Math.PI * i) / count - Math.PI / 2,
      r = i % 2 ? inner : outer;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }).join("")}Z`;
export const smallSun = (
  k: Kit,
  name: string,
  r: number,
  { heart, edge, ground }: { heart: string; edge: string; ground: string },
) =>
  dot(0, 0, r * 1.32, r * 1.32, ground) +
  lit(
    flat(rays(10, r * 0.86, r * 1.18), edge) +
      dot(
        0,
        0,
        r * 0.8,
        r * 0.8,
        k.radial(
          name,
          [-r * 0.2, -r * 0.2, r],
          [
            [0, "#fffdf0"],
            [0.45, heart],
            [1, edge],
          ],
        ),
      ),
    heart,
  );
