import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { tal, type Tal } from "../props/tal";
import { INK, RED } from "./cloth";

/** The mask pushed up on one side of the head (from behind an ear hides it), its red cord tied round the head. */
const CORD: Record<RedesignView, readonly Pt[]> = {
  down: [
    [46, 72],
    [70, 60],
    [100, 56],
    [130, 60],
    [154, 72],
  ],
  left: [
    [60, 54],
    [84, 56],
    [116, 68],
    [152, 90],
  ],
  up: [
    [46, 72],
    [74, 84],
    [100, 87],
    [126, 84],
    [154, 72],
  ],
};
const MASK: Record<"down" | "left", Tal> = {
  down: { at: [134, 54], turn: 22, size: 0.98, wide: 0.86 },
  left: { at: [112, 58], turn: 8, size: 1 },
};
const TIED =
  "M100 86Q94 95 88 97L92 102Q99 98 102 88ZM101 86Q107 95 113 98L108.6 103Q102 98 99 88Z";
export const mask = (dir: RedesignView) => (k: Kit) => {
  const d = smooth(CORD[dir], false);
  return (
    k.cut(
      line(d, INK, 5.2) + line(d, RED.base, 2.8) + line(d, RED.light, 0.8, 0.7),
      headPast(dir, 1.6),
    ) +
    (dir === "up"
      ? k.form(TIED, RED.base, "") +
        `<circle cx="100" cy="87" r="3.4" fill="${RED.base}" stroke="${INK}" stroke-width="1.6"/>`
      : tal(k, MASK[dir]))
  );
};
