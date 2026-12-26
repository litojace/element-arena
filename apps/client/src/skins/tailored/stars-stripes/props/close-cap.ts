import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges, sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A cap that lies close on the skull, cut from the champion's own head in each
 * view: over the brow in front, lower at the nape, `past` the head by its
 * thickness. A pilot's cap, a comms cap, a ball cap's crown, a helmet.
 */
export interface CloseCap {
  head: CharacterId;
  cloth: Fabric;
  /** The height of its edge over the brow and at the nape. */
  brow: number;
  nape: number;
  /** The top of the crown, and how far the cap stands off the head. */
  top: number;
  past: number;
  /** How broad the crown is near its top, as a share of its foot. */
  full?: number;
  /** Seams, panels and badges, inside its outline. */
  worn?: (k: Kit, on: CapPlaces, dir: RedesignView) => string;
}
export interface CapPlaces {
  /** Its lower edge, from the viewer's left. */
  edge: Pt[];
  middle: number;
  half: number;
  /** Its cloth, for what lies round it. */
  round: Drape;
  /** A line from its top down to the edge, `u` round it (-1 to 1). */
  rib: (u: number) => Pt[];
}
/** From this height up the head rounds off to its top. */
const SKULL = 60;

export const capPlaces = (
  dir: RedesignView,
  { head, brow, nape, top, past }: CloseCap,
): CapPlaces => {
  const edge = ringEdges(
    { head, brow, nape, tall: 0, thick: 0 },
    dir,
  )(1).map(([x, y], i, all): Pt => [
    x + (past * 0.4 + 1.2) * ((2 * i) / (all.length - 1) - 1),
    y,
  ]);
  const [a, b] = [edge[0][0], edge[edge.length - 1][0]],
    middle = (a + b) / 2,
    half = (b - a) / 2;
  const row = (v: number, sag: number) => {
    const [l, r] = sides(head, dir, v);
    return [v, l! - past, r! + past, sag] as const;
  };
  const round = drape([
    [top + 3, middle - half * 0.45, middle + half * 0.45, 1],
    row(SKULL, 2.4),
    [(edge[0][1] + edge[edge.length - 1][1]) / 2, a, b, 5],
  ]);
  const rib = (u: number): Pt[] => {
    const at = ((u + 1) / 2) * (edge.length - 1),
      i = Math.min(edge.length - 2, Math.floor(at)),
      s = at - i;
    const end: Pt = [
      edge[i][0] + (edge[i + 1][0] - edge[i][0]) * s,
      edge[i][1] + (edge[i + 1][1] - edge[i][1]) * s,
    ];
    return [0, 0.2, 0.45, 0.72, 1].map((t): Pt => [
      middle + (end[0] - middle) * Math.sin((t * Math.PI) / 2) ** 0.8,
      top + (end[1] - top) * (1 - Math.cos((t * Math.PI) / 2)),
    ]);
  };
  return { edge, middle, half, round, rib };
};
export const closeCap = (k: Kit, dir: RedesignView, cap: CloseCap) => {
  const { head, cloth, top, past, full = 0.4, worn } = cap;
  const on = capPlaces(dir, cap),
    { edge, middle, half } = on;
  const up = (side: 0 | 1): Pt[] => {
    const [x, y] = edge[side ? edge.length - 1 : 0],
      out = side ? 1 : -1;
    const steps = [1, 0.5, 0].map((t) => SKULL + (y - SKULL) * t);
    return [
      [x, y],
      ...steps
        .slice(1)
        .map((v): Pt => [sides(head, dir, v)[side]! + out * past, v]),
      [middle + out * half * full, top + (SKULL - top) * 0.36],
    ];
  };
  const shape = `${smooth([...up(0), [middle, top], ...up(1).reverse()], false)}${smooth([...edge].reverse(), false).replace("M", "L")}Z`;
  return `<g data-hat="worn">${k.form(
    shape,
    clothFill(k, "cap", cloth, [middle - half, top, middle + half * 0.9, 74]),
    (worn?.(k, on, dir) ?? "") +
      // Its near edge, turned under.
      line(smooth(edge, false), cloth.deep, 3, 0.5),
  )}</g>`;
};
