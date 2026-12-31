import { flat, line, type Pt } from "../../champion-redesign/kit";
import type { Drape } from "./drape";

/**
 * A skirt in fine standing pleats: every line printed or sewn round it breaks
 * at each pleat, whose far side lies in shade.
 */
export function pleated(on: Drape, count: number, depth = 1.5) {
  const points = (v: number): Pt[] =>
    Array.from({ length: count * 2 + 1 }, (_, i): Pt => {
      const { x, y, narrow } = on.spot(-1 + i / count, v);
      return [x, y + (i % 2 ? depth * narrow : 0)];
    });
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const level = (v: number) => `M${points(v).map(p).join("L")}`;
  const band = (v0: number, v1: number) =>
    `${level(v0)}L${points(v1).reverse().map(p).join("L")}Z`;
  return {
    points,
    level,
    band,
    /** The shaded far sides and the lit ridges, from the waist to the hem. */
    relief: (v0: number, v1: number, shade: string, light: string) => {
      const top = points(v0),
        foot = points(v1);
      let far = "",
        ridges = "";
      for (let i = 1; i < top.length - 1; i += 2) {
        far += `M${p(top[i])}L${p(top[i + 1])}L${p(foot[i + 1])}L${p(foot[i])}Z`;
        ridges += `M${p(top[i])}L${p(foot[i])}`;
      }
      return flat(far, shade, 0.5) + line(ridges, light, 0.9, 0.55);
    },
    /** A row of marks, one on each pleat: `mark` draws it in one path. */
    row: (v: number, mark: (at: Pt) => string) =>
      points(v)
        .filter((_, i) => i % 2)
        .map(mark)
        .join(""),
  };
}
