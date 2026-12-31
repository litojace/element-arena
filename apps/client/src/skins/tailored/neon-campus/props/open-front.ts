import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { inked } from "./inked";

/**
 * A coat's front that opens on what is worn under it, cut on the coat's own
 * drape: a blazer's V down to its button, a lab coat open to the hem.
 */
export interface OpenFront {
  cloth: Fabric;
  /** What shows in the opening. */
  inside: Fabric;
  /** Half the opening, as `u` round the body, down from the neck. */
  gap: readonly (readonly [v: number, half: number])[];
  /** How far down the lapels turn back; none without. */
  lapelTo?: number;
  lapel?: Fabric;
  /** The line sewn along the opening's edges. */
  edge?: string;
  /** Worn on the shirt, under the lapels: a tie, its buttons. */
  worn?: string;
}
/** How much of the far half profile still shows. */
const FAR = 0.62;
export const openFront = (
  k: Kit,
  on: Drape,
  dir: RedesignView,
  { cloth, inside, gap, lapelTo, lapel = cloth, edge, worn = "" }: OpenFront,
) => {
  const c = frontOf(dir),
    far = dir === "left" ? FAR : 1;
  const run = (way: 1 | -1): Pt[] =>
    gap.map(([v, half]): Pt => {
      const { x, y } = on.spot(c + way * half * (way < 0 ? far : 1), v);
      return [x, y];
    });
  const sides = { "-1": run(-1), "1": run(1) } as const;
  const shape = `${smooth(sides[-1], false)}${smooth([...sides[1]].reverse(), false).replace("M", "L")}Z`;
  const [top] = sides[1];
  const turned = (way: 1 | -1) => {
    if (!lapelTo) return "";
    const [x0, y0] = sides[way][0],
      wide = way < 0 ? far : 1,
      foot = on.spot(
        c + way * halfAt(gap, lapelTo) * (way < 0 ? far : 1),
        lapelTo,
      );
    const at = (dx: number, y: number) =>
      `${(x0 + way * dx * wide).toFixed(1)} ${y.toFixed(1)}`;
    const notch = y0 + (foot.y - y0) * 0.42;
    return inked(
      k.form(
        `M${at(0, y0)}L${foot.x.toFixed(1)} ${foot.y.toFixed(1)}L${at(8, notch + 4)}L${at(3.6, notch)}L${at(9.6, notch - 3)}L${at(9, y0 - 1)}Z`,
        clothFill(k, way < 0 ? "lapell" : "lapelr", lapel, [
          x0 - 8,
          y0,
          x0 + 9,
          foot.y,
        ]),
        "",
      ),
      lapel.deep,
      1.7,
    );
  };
  return (
    path(
      shape,
      clothFill(k, "inside", inside, [top[0] - 22, 118, top[0], 146]),
      ` stroke="${edge ?? cloth.deep}" stroke-width="2.4"`,
    ) +
    worn +
    line(
      ([-1, 1] as const).map((way) => smooth(sides[way], false)).join(""),
      edge ?? cloth.deep,
      1.6,
    ) +
    turned(-1) +
    turned(1)
  );
};
const halfAt = (gap: OpenFront["gap"], v: number) => {
  const i = Math.max(
      1,
      gap.findIndex(([at]) => at >= v),
    ),
    [a, b] = [gap[i - 1], gap[i]];
  return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]);
};
