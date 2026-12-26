import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { closedOn, gripOn } from "../../closed-paw";
import { rabbitLantern } from "../../props/rabbit-lantern";
import { bambooRod } from "../../props/star-lantern";
import type { TailoredLayers, TailorView } from "../../types";
import { PAW } from "./cloth";

interface Rod {
  foot: Pt;
  tip: Pt;
  /** Where the paw closes on it, as a part of the way from its foot. */
  grip: number;
  wrist: Pt;
}
/** The rabbit lantern on its bamboo rod, in the paw that held the mallet. */
const FRONT: Rod = {
  foot: [130, 169],
  tip: [175, 82],
  grip: 0.14,
  wrist: [134.6, 145],
};
const ROD: Record<RedesignView, Rod> = {
  down: FRONT,
  left: { foot: [109, 158], tip: [30, 112], grip: 0.16, wrist: [100, 141] },
  // Its arm is mirrored from behind (REAR_ARMS_MIRRORED).
  up: FRONT,
};
/**
 * A raised arm is drawn hanging and turned out by the rig, 85 degrees or so:
 * the rod lies level there, and its lantern on its side, so that both are right
 * once the arm is up.
 */
const RAISED: Record<"front" | "side", Rod & { hangs: number }> = {
  front: {
    foot: [104, 157],
    tip: [193, 116],
    grip: 0.16,
    wrist: [118, 137],
    hangs: 85,
  },
  side: {
    foot: [101, 143],
    tip: [64, 210],
    grip: 0.16,
    wrist: [97, 139],
    hangs: -80,
  },
};
const CORD = 5;
export const lantern = ({ dir, arms }: TailorView): TailoredLayers => {
  const rod: Rod & { hangs?: number } =
      arms === "raised" ? RAISED[dir === "left" ? "side" : "front"] : ROD[dir],
    { foot, tip, grip, wrist, hangs = 0 } = rod,
    [x, y] = tip;
  return {
    armR: closedOn(
      { dir, arm: "armR" },
      {
        fur: PAW,
        ...gripOn(foot, tip, grip),
        wrist,
        size: arms === "raised" ? 1.25 : 1,
      },
      (k) =>
        bambooRod(foot, tip, 3.2) +
        group(
          line(`M${x} ${y}V${y + CORD}`, "#4a1016", 1.4) +
            rabbitLantern(k, "rabbit", {
              from: [x, y + CORD],
              size: 1.12,
              // It looks away from its bearer.
              turned: dir !== "left",
            }),
          `rotate(${hangs} ${x} ${y})`,
        ),
    ),
  };
};
