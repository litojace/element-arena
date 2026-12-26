import { group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { yuzu } from "../../props/yuzu";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { GOLD, INK } from "./cloth";

const WIDE = 24,
  DEEP = 6.6;
/** Half of the ring: its far side, or the near one. */
const arc = (near: boolean) => {
  const d = `M${-WIDE} 0A${WIDE} ${DEEP} 0 0 ${near ? 0 : 1} ${WIDE} 0`;
  return (
    line(d, INK, 7) +
    line(d, near ? GOLD.base : GOLD.deep, 4.4) +
    (near
      ? line(`M${-WIDE * 0.8} 3.4Q${-WIDE * 0.3} 6.4 4 5.6`, GOLD.light, 1.5)
      : "")
  );
};
const AT: Record<RedesignView, string> = {
  down: "translate(100 36)",
  left: "translate(102 36)",
  up: "translate(100 36)",
};
/** The yuzu on its head, a smooth ring of gold round its middle. */
export const ringedYuzu = (k: Kit, dir: RedesignView) => {
  const way = dir === "up" ? -1 : 1;
  return group(
    softGlow(
      k,
      { r: 30, color: "#ffd85a" },
      group(arc(false), `rotate(${-10 * way})`) +
        yuzu(k, "yuzu", { at: [0, 0], size: 1.3, ink: INK, leaf: way }) +
        group(arc(true), `rotate(${-10 * way})`),
    ),
    AT[dir],
  );
};
