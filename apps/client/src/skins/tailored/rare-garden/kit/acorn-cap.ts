import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { roundCap, type RoundCapPlaces } from "../../sky-pirates/kit/round-cap";
import type { Kit } from "../../types";

/** An acorn's cup worn for a cap: rows of scales, a rolled lip and its stalk. */
export interface AcornCap {
  head: CharacterId;
  cloth: Fabric;
  ink: string;
  brow: number;
  nape: number;
  top: number;
}
const ROWS = [4, 11, 18, 25],
  ACROSS = 8;
const scales = ({ edge }: RoundCapPlaces, tall: number, deep: string) => {
  const last = edge.length - 1,
    middle = (edge[0][0] + edge[last][0]) / 2;
  /** On the cup, `t` of the way along its edge and `up` from it. */
  const on = (t: number, up: number): Pt => {
    const i = Math.min(last - 1, Math.floor(t * last)),
      s = t * last - i,
      x = edge[i][0] + (edge[i + 1][0] - edge[i][0]) * s,
      y = edge[i][1] + (edge[i + 1][1] - edge[i][1]) * s;
    return [
      middle + (x - middle) * Math.sqrt(Math.max(0, 1 - (up / tall) ** 2)),
      y - up,
    ];
  };
  return ROWS.map((up, row) =>
    Array.from({ length: ACROSS + (row % 2) }, (_, i) => {
      const from = (i - (row % 2) / 2) / ACROSS,
        to = from + 1 / ACROSS,
        clamp = (t: number) => Math.min(1, Math.max(0, t));
      return smooth(
        [
          on(clamp(from), up + 5),
          on(clamp((from + to) / 2), up - 1.6),
          on(clamp(to), up + 5),
        ],
        false,
      );
    }).join(""),
  )
    .map((d) => line(d, deep, 1.5, 0.75))
    .join("");
};
export const acornCap = (
  k: Kit,
  dir: RedesignView,
  { cloth, ink, head, brow, nape, top }: AcornCap,
) => {
  const stalk = `M100 ${top + 4}Q99 ${top - 4} ${dir === "up" ? 95 : 105} ${top - 9}`;
  return (
    line(stalk, ink, 7) +
    line(stalk, cloth.base, 4.2) +
    line(stalk, cloth.light, 1.2, 0.8) +
    roundCap(k, dir, {
      head,
      cloth,
      brow,
      nape,
      top,
      worn: (on) =>
        scales(on, brow - top, cloth.deep) +
        line(on.level(1.4), cloth.deep, 7.4, 0.8) +
        line(on.level(1), cloth.base, 5) +
        line(on.level(2), cloth.light, 1.3, 0.8),
    })
  );
};
