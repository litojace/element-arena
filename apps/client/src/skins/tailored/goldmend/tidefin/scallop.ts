import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { goldLine, tile } from "../../vestment/porcelain";
import { WARE } from "./ware";

/**
 * A scallop of white ware open like a fan on its hinge at (0, 0): ribs of
 * gold, the glaze pooled at its edge. On its brow, its collar and its back.
 */
interface Scallop {
  /** How far its middle rib reaches, and its last ones. */
  tall: number;
  wide: number;
  ribs: number;
  /** Degrees from the middle to the last rib. */
  spread: number;
}
const RAD = Math.PI / 180;
const n = (v: number) => v.toFixed(1);
export function scallop(
  k: Kit,
  name: string,
  { tall, wide, ribs, spread }: Scallop,
) {
  /** The edge at `turn` degrees from upright, `share` of the way out. */
  const at = (turn: number, share = 1): Pt => {
    const reach = wide + (tall - wide) * Math.cos((turn / spread) * 90 * RAD);
    return [
      Math.sin(turn * RAD) * reach * share,
      -Math.cos(turn * RAD) * reach * share,
    ];
  };
  const step = (2 * spread) / ribs,
    turns = Array.from({ length: ribs + 1 }, (_, i) => -spread + step * i);
  const p = ([x, y]: Pt) => `${n(x)} ${n(y)}`;
  /** Its scalloped edge at a share of its size, from the left to the right. */
  const edge = (share: number) =>
    turns
      .map((turn, i) =>
        i
          ? `Q${p(at(turn - step / 2, share * 1.13))} ${p(at(turn, share))}`
          : p(at(turn, share)),
      )
      .join("");
  const back = (share: number) =>
    [...turns]
      .reverse()
      .map((turn, i) =>
        i
          ? `Q${p(at(turn + step / 2, share * 1.13))} ${p(at(turn, share))}`
          : p(at(turn, share)),
      )
      .join("");
  const foot = tall * 0.07;
  const shape = `M${n(-foot)} 0L${edge(1)}L${n(foot)} 0Q0 ${n(foot)} ${n(-foot)} 0Z`;
  return tile(k, name, shape, WARE, {
    span: [-wide * 0.6, -tall * 0.9, wide * 0.6, 0],
    rim: Math.max(1.2, tall * 0.018),
    inner:
      flat(
        `M${edge(1.02)}L${back(0.78)}Z`,
        k.radial(
          `${name}g`,
          [0, 0, tall],
          [
            [0.7, "#a6e0cb"],
            [0.86, WARE.glaze],
            [1, WARE.pool],
          ],
        ),
      ) +
      line(`M${edge(0.56)}`, WARE.shade, tall * 0.02, 0.9) +
      goldLine(
        turns
          .slice(1, -1)
          .map((turn) => `M0 0L${p(at(turn, 0.96))}`)
          .join(""),
        Math.max(1.4, tall * 0.02),
      ),
  });
}
