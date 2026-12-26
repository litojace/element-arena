import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { roundHelm, type RoundHelm } from "../props/round-helm";
import { BRASS, CORAL, TEAL } from "./cloth";

const HELM: RoundHelm = {
  head: "tidefin",
  shell: TEAL,
  rim: BRASS,
  brow: 66,
  nape: 73,
  top: 40,
  seams: [-0.55, 0.55],
};
/** One fin along the middle of the skull: edge on from the front and behind. */
const FIN: Record<RedesignView, { d: string; rays: string }> = {
  down: {
    d: "M94.4 62Q92.4 40 100 22Q107.6 40 105.6 62Z",
    rays: "M100 30V58",
  },
  up: {
    d: "M94.4 74Q92.4 40 100 22Q107.6 40 105.6 74Z",
    rays: "M100 30V70",
  },
  left: {
    d: "M66 54Q72 30 94 22Q104 20 116 25Q111 30 118 34Q127 37 133 45Q126 47 130 54Q133 58 138 66L118 68Q96 46 66 54Z",
    rays: "M76 50Q82 36 94 28M90 48Q98 36 111 30M104 52Q111 42 124 41M116 60Q121 52 129 50",
  },
};
const fin = (k: Kit, dir: RedesignView) => {
  const { d, rays } = FIN[dir];
  return k.form(
    d,
    clothFill(k, "fin", CORAL, [84, 24, 112, 60]),
    line(rays, CORAL.deep, 1.5, 0.8),
  );
};
/** A swimmer's close helm, edged in brass, with one coral fin. */
export const helm = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? fin(k, dir) + roundHelm(k, dir, HELM)
    : roundHelm(k, dir, HELM) + fin(k, dir);
