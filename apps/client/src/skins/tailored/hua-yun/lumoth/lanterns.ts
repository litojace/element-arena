import type { Pt } from "../../../../champion-redesign/kit";
import {
  FAR,
  NEAR,
  onStem,
} from "../../../../champion-redesign/lumoth-antennae";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayer } from "../../types";
import { paperLantern } from "../props/paper-lantern";
import { INK } from "./cloth";

/** A small red lantern on each antenna, hung from the light at its tip. */
const hung = (k: Kit, name: string, [x, y]: Pt) =>
  paperLantern(k, name, { from: [x, y + 4], cord: 4, size: 0.96, ink: INK });
export const lanterns = (dir: RedesignView): TailoredLayer => {
  if (dir === "left")
    return {
      under: (k) => hung(k, "far", onStem(1, FAR)),
      over: (k) => hung(k, "near", onStem(1, NEAR)),
    };
  const [x, y] = onStem(1);
  return {
    over: (k) => hung(k, "right", [x, y]) + hung(k, "left", [200 - x, y]),
  };
};
