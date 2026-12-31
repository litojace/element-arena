import { dot, flat, line } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";

/** Alebrije paint: carved copal wood in one loud color, every hand's breadth of it dotted and striped in the others. */
export const INK = "#3d0a35";
export const WOOD = fabric("cotton", "#6b3bd1", {
    light: "#b79bff",
    deep: "#301672",
  }),
  TEAL = fabric("cotton", "#16b5ab", { light: "#9ff5e2", deep: "#0a5a66" });
export const YELLOW = "#ffd12e",
  PINK = "#ff5fa8",
  ORANGE = "#ff8a26",
  WHITE = "#fff8ea",
  AQUA = "#2fd6c8";
/** What one row round a carving is painted with. */
export type Row =
  | readonly [v: number, "dots", color: string, r: number, count: number]
  | readonly [v: number, "line", color: string, wide: number]
  | readonly [v: number, "teeth", color: string, tall: number, count: number]
  | readonly [v: number, "drops", color: string, heart: string, count: number];
const places = (count: number) =>
  Array.from({ length: count }, (_, i) => ((i + 0.5) / count) * 2 - 1);
export const painted = (on: Drape, rows: readonly Row[]) =>
  rows
    .map((row) => {
      const [v, kind, color] = row;
      if (kind === "line") return line(on.level(v), color, row[3]);
      const [, , , size, count] = row;
      const mark =
        kind === "dots"
          ? dot(0, 0, size as number, size as number, color)
          : kind === "teeth"
            ? flat(`M-3.4 0H3.4L0 ${size}Z`, color)
            : flat("M0 -4.6Q4 1 0 3.4Q-4 1 0 -4.6Z", color) +
              dot(0, 0.4, 1.2, 1.2, size as string);
      return places(count)
        .map((u) => sewn(mark, on.spot(u, v)))
        .join("");
    })
    .join("");
