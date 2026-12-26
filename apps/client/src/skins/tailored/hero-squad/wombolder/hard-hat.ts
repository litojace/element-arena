import type { RedesignView } from "../../../../champion-redesign/registry";
import { capBill } from "../../stars-stripes/props/cap-bill";
import { capPlaces } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { roundHelm, type RoundHelm } from "../props/round-helm";
import { YELLOW } from "./cloth";

const HAT: RoundHelm = {
  head: "wombolder",
  shell: YELLOW,
  rim: YELLOW,
  brow: 64,
  nape: 71,
  top: 39,
  seams: [-0.5, 0.5],
  ridge: true,
};
/** A plain site helmet: a ridge over the crown, a short peak. */
export const hardHat = (k: Kit, dir: RedesignView) =>
  roundHelm(k, dir, HAT) +
  capBill(k, dir, capPlaces(dir, { ...HAT, cloth: YELLOW, past: 2.6 }), {
    cloth: YELLOW,
    long: 13,
  });
