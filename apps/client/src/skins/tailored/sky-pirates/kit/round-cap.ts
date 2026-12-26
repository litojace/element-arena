import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A cap with a full round crown, from the champion's own brow over the skull:
 * a flyer's helmet, the crown of a fur-edged hat.
 */
export interface RoundCap {
  head: CharacterId;
  cloth: Fabric;
  /** The height of its edge over the brow and at the nape, and of its top. */
  brow: number;
  nape: number;
  top: number;
  /** Seams, straps and stitches, kept inside its outline. */
  worn?: (on: RoundCapPlaces, dir: RedesignView) => string;
}
export interface RoundCapPlaces {
  /** Its lower edge, from the viewer's left. */
  edge: readonly Pt[];
  /** A line round it, `up` from its edge; its ends run out past the outline. */
  level: (up: number) => string;
  /** From its top down to its edge, `u` round it (-1 to 1). */
  rib: (u: number, aside?: number) => string;
}
export const roundCapPlaces = (
  dir: RedesignView,
  { head, brow, nape, top }: RoundCap,
): RoundCapPlaces => {
  const edge = ringEdges({ head, brow, nape, tall: 0, thick: 1.6 }, dir)(1),
    middle = (edge[0][0] + edge[edge.length - 1][0]) / 2;
  return {
    edge,
    level: (up) =>
      smooth(
        edge.map(([x, y]): Pt => [middle + (x - middle) * 1.1, y - up]),
        false,
      ),
    rib: (u, aside = 0) => {
      const [x, y] = edge[Math.round(((u + 1) / 2) * (edge.length - 1))];
      return smooth(
        [0, 0.3, 0.6, 0.85, 1].map((t): Pt => [
          middle + aside + (x - middle) * Math.sin((t * Math.PI) / 2),
          top + (y - top) * (1 - Math.cos((t * Math.PI) / 2)),
        ]),
        false,
      );
    },
  };
};
export const roundCap = (k: Kit, dir: RedesignView, cap: RoundCap) => {
  const on = roundCapPlaces(dir, cap),
    { edge } = on,
    [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1],
    middle = (ax + bx) / 2,
    half = (bx - ax) / 2;
  const crown = Array.from({ length: 13 }, (_, i): Pt => {
    const t = (Math.PI * i) / 12,
      across = -Math.cos(t);
    const foot = ay + ((by - ay) * (across + 1)) / 2;
    return [
      middle + half * Math.sign(across) * Math.abs(across) ** 0.86,
      foot - (foot - cap.top) * Math.sin(t) ** 0.9,
    ];
  });
  return `<g data-hat="worn">${k.form(
    `${smooth(crown, false)}${smooth([...edge].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "cap", cap.cloth, [ax, cap.top, bx, 74]),
    (cap.worn?.(on, dir) ?? "") +
      // Its near edge, turned under.
      line(smooth(edge, false), cap.cloth.deep, 3, 0.5),
  )}</g>`;
};
