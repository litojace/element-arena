import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { silkTassel } from "../kit/tassel";
import { INK, RED } from "./cloth";

const AT = 143;
/** Wound twice round the waist, in soft creases. */
export const wound = (on: Drape) =>
  line(on.level(AT), INK, 13) +
  line(on.level(AT), RED.base, 9.6) +
  line(on.level(AT - 2.6), RED.light, 1.6, 0.8) +
  line(on.level(AT + 0.6), RED.deep, 1.2, 0.9) +
  line(on.level(AT + 4), RED.deep, 1.6, 0.5);
/** Knotted at the hip: a flat knot, and a tassel on each end. */
const KNOT: Record<"down" | "left", { at: Pt; ends: readonly [Pt, Pt] }> = {
  down: {
    at: [82, 148],
    ends: [
      [76.4, 157],
      [86.6, 159],
    ],
  },
  left: {
    at: [94, 149],
    ends: [
      [88.4, 157.6],
      [98.6, 159],
    ],
  },
};
export const knotted = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { at, ends } = KNOT[dir];
  return (
    ends
      .map((to, i) =>
        silkTassel(k, `end${i}`, { from: at, to, ink: INK, silk: RED }),
      )
      .join("") +
    group(
      path(
        "M-6.4 -3.4Q0 -6.4 6.4 -3.4Q8 0 6 3.8Q0 6.4 -6 3.8Q-8 0 -6.4 -3.4Z",
        clothFill(k, "knot", RED, [-6, -4, 6, 4]),
        ` stroke="${INK}" stroke-width="1.9"`,
      ) + line("M-2.6 -4Q.6 0 -2 4", RED.deep, 1.1),
      `translate(${at.join(" ")})`,
    )
  );
};
