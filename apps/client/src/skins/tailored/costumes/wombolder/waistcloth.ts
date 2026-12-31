import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { HEMP } from "./cloth";

/** A length of coarse cloth wound round the shirt and tucked in on itself. */
const ROUND: Record<"front" | "side", string> = {
  front:
    "M70 137.6Q100 144.8 130 137.6Q131.2 140.8 131 144.4Q100 152 69 144.4Q68.8 140.8 70 137.6Z",
  side: "M73 137.8Q100 144.8 129.2 137.2Q130.6 140.8 130.6 144Q100 152 72 144.6Q71.8 140.8 73 137.8Z",
};
const CREASES: Record<"front" | "side", string> = {
  front: "M69.4 140.4Q100 147.4 130.6 140M69 142.8Q98 149.2 131 142.4",
  side: "M72.4 140.4Q100 147.4 130 139.8M72 143Q98 149.2 130.6 142.2",
};
/** The tucked end, hanging over the hip. */
const END: Record<Exclude<RedesignView, "up">, Pt> = {
  down: [118, 143],
  left: [84, 145],
};
export const waistcloth = (k: Kit, dir: RedesignView) => {
  const view = dir === "left" ? "side" : "front";
  const round = k.form(
    ROUND[view],
    clothFill(k, "waistcloth", HEMP, [70, 142, 130, 148]),
    line(CREASES[view], HEMP.deep, 1.1, 0.7),
  );
  if (dir === "up") return round;
  const [x, y] = END[dir];
  const run: readonly Pt[] = [
    [x, y],
    [x + 1.6, y + 7],
    [x + 1, y + 14],
  ];
  return (
    round +
    k.form(
      `M${x - 3.4} ${y - 2}Q${x + 1} ${y - 4} ${x + 4.6} ${y - 1.6}Q${x + 6} ${y + 7} ${x + 5.6} ${y + 14.6}L${x + 2.4} ${y + 13}L${x - 0.6} ${y + 15.4}L${x - 3.4} ${y + 13.4}Q${x - 2.4} ${y + 6} ${x - 3.4} ${y - 2}Z`,
      clothFill(k, "tuck", HEMP, [x - 4, y, x + 6, y + 12]),
      fold(k, "tuckf", run, 3.4, HEMP, { depth: 0.6 }),
    )
  );
};
