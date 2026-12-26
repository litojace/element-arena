import type { CharacterId } from "@arena/shared";
import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges } from "../../props/tilted-ring";

/** Half a ball on the skull, whatever the skull's own shape: a cap, a beanie. */
export interface Dome {
  head: CharacterId;
  /** Its edge over the brow and at the nape, and its top. */
  brow: number;
  nape: number;
  top: number;
  /** How far it stands off the head on each side. */
  past?: number;
  /** How far its top leans back, in profile. */
  slouch?: number;
}
const STEPS = [0, 0.2, 0.4, 0.6, 0.8];
export const dome = (
  { head, brow, nape, top, past = 1.6, slouch = 0 }: Dome,
  dir: RedesignView,
) => {
  const edge = ringEdges({ head, brow, nape, tall: 0, thick: 0.6 }, dir)(1),
    [left, right] = [edge[0], edge[edge.length - 1]],
    middle = (left[0] + right[0]) / 2,
    half = (right[0] - left[0]) / 2 + past;
  /** Its edge, `across` it from -1 to 1, between the points it is given by. */
  const foot = (across: number) => {
    const at = ((across + 1) / 2) * (edge.length - 1),
      i = Math.min(edge.length - 2, Math.floor(at));
    return edge[i][1] + (edge[i + 1][1] - edge[i][1]) * (at - i);
  };
  /** Where it lies: `u` round it (-1 to 1), `up` from its edge to its top. */
  const spot = (u: number, up: number): Pt => {
    const turn = (up * Math.PI) / 2,
      across = Math.sin((u * Math.PI) / 2),
      rise = Math.sin(turn);
    return [
      middle +
        half * across * Math.cos(turn) +
        (dir === "left" ? slouch * rise * rise : 0),
      foot(across) * (1 - rise) + top * rise,
    ];
  };
  const over = [
      ...STEPS.map((up) => spot(-1, up)),
      spot(0, 1),
      ...[...STEPS].reverse().map((up) => spot(1, up)),
    ],
    under = Array.from({ length: 9 }, (_, i) => spot(1 - i / 4, 0));
  return {
    spot,
    /** Its lower edge, from the viewer's right. */
    edge: smooth(under, false),
    shape: `${smooth(over, false)}${smooth(under, false).replace("M", "L")}Z`,
  };
};
