import { line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { headband } from "../props/headband";
import { edgeGlow } from "../props/soft-glow";
import { CYAN, NIGHT } from "./cloth";

const STRAP: TiltedRing = {
  head: "coilemur",
  brow: 66,
  nape: 74,
  tall: 5,
  thick: 0.6,
};
/** The glass is taller than its strap, over the brow alone. */
const GLASS: TiltedRing = { ...STRAP, brow: 69, nape: 77, tall: 12, thick: 2 };
/** Which of the ring's points the glass runs between. */
const SPAN: Record<"down" | "left", readonly [number, number]> = {
  down: [1, 8],
  left: [0, 5],
};
const glass = (k: Kit, dir: "down" | "left") => {
  const edge = ringEdges(GLASS, dir),
    run = (t: number) => edge(t).slice(...SPAN[dir]),
    [top, foot] = [run(0), run(1)];
  const shape = `${smooth(top, false)}${smooth([...foot].reverse(), false).replace("M", "L")}Z`;
  return (
    edgeGlow(shape, CYAN) +
    k.form(
      shape,
      k.linear(
        "glass",
        [0, top[2][1] - 2, 0, foot[2][1] + 2],
        [
          [0, "#e4fdff"],
          [0.45, CYAN],
          [1, "#1f9fd0"],
        ],
      ),
      line(smooth(run(0.3), false), "#ffffff", 2, 0.85),
    )
  );
};
/** A visor of cyan glass, pushed up on the brow. */
export const visor = (k: Kit, dir: RedesignView) =>
  headband(k, dir, STRAP, NIGHT) + (dir === "up" ? "" : glass(k, dir));
