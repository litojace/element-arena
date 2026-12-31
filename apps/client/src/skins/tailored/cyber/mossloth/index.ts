import { group, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import type { Kit, TailoredCostume } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { INK } from "../props/paint";
import { CREAM, KHAKI, MOSS, PAW } from "./cloth";
import { gardenerBody, planter } from "./planter";
import { leaf, sapling } from "./sapling";

const { front, side } = ARM_POSES.mossloth;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(KHAKI, { trim: MOSS.base }), {
    front,
    side,
    long: 0.68,
  }),
  KHAKI,
  side,
);
const kept = onPalm(
  "sapling",
  PAW,
  sapling,
  {
    down: { palm: [59.4, 145.6], wrist: [68.5, 133.9] },
    left: { palm: [59.5, 147.1], wrist: [70.8, 134] },
  },
  { size: 0.86 },
);
const CAP: Helmet = {
  head: "mossloth",
  paint: MOSS,
  pods: CREAM,
  studs: CREAM,
  brow: 64,
  nape: 76,
  top: 43,
  seams: [
    [-0.5, 0, 0.5],
    [-0.5, 0.1, 0.62],
  ],
};
/** A sprout has taken root on top, and it lets it. */
const SPROUT =
  line("M0 4V-7", INK, 5) +
  line("M0 4V-7", MOSS.light, 2.6) +
  group(leaf(), "translate(0 -6) rotate(-14)") +
  group(leaf(), "translate(0 -6) scale(-1 1) rotate(-14)");
const cap = (k: Kit, dir: RedesignView) =>
  group(SPROUT, `translate(${dir === "left" ? 103 : 100} 42)`) +
  helmet(k, dir, CAP);

/**
 * Mossloth "Treehugger Mk": a gardener robot that listens to plants, one
 * sapling under glass on its palm and a trough of young ones behind.
 */
export const MOSSLOTH: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, MOSS),
      ...holding(sleeves(view), kept(view)),
      body: { over: (k) => gardenerBody(k, dir) },
      // The trough stands where its own garden grew.
      wings: { keep: "", over: (k) => planter(k, dir) },
      head: { over: (k) => cap(k, dir) },
      flame: { keep: "" },
    };
  },
};
