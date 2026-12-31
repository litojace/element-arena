import type { CharacterId } from "@arena/shared";
import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges } from "../../props/tilted-ring";

/** A round crown cut from the champion's own head: helmet, bell, knit cap. */
export interface DomeCut {
  head: CharacterId;
  /** The height of its edge over the brow and at the nape. */
  brow: number;
  nape: number;
  /** The top of the crown. */
  top: number;
  /** How far its edge stands off the head. */
  past: number;
  /** How far down from the top its sides turn upright. */
  round: number;
}
export interface Dome {
  /** Its lower edge, from the viewer's left. */
  edge: Pt[];
  middle: number;
  half: number;
  shape: string;
  /** Its edge moved `up`, as a line. */
  rim: (up: number) => string;
  /** A line from its top down to the edge, `u` round it (-1 to 1). */
  rib: (u: number) => string;
}
export const domeOf = (
  dir: RedesignView,
  { head, brow, nape, top, past, round }: DomeCut,
): Dome => {
  const edge = ringEdges(
    { head, brow, nape, tall: 0, thick: 0 },
    dir,
  )(1).map(([x, y], i, all): Pt => [
    x + past * ((2 * i) / (all.length - 1) - 1),
    y,
  ]);
  const [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1],
    middle = (ax + bx) / 2,
    half = (bx - ax) / 2;
  const foot = smooth([...edge].reverse(), false).replace("M", "L");
  return {
    edge,
    middle,
    half,
    shape: `M${ax} ${ay}C${ax} ${top + round} ${middle - half * 0.62} ${top} ${middle} ${top}C${middle + half * 0.62} ${top} ${bx} ${top + round} ${bx} ${by}${foot}Z`,
    rim: (up) =>
      smooth(
        edge.map(([x, y]): Pt => [x, y - up]),
        false,
      ),
    rib: (u) =>
      `M${middle + u * half * 0.24} ${top + 2}Q${middle + u * half * 0.84} ${top + round} ${middle + u * half * 0.96} ${(ay + by) / 2 + 4}`,
  };
};
