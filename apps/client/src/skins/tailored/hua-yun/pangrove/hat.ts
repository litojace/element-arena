import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { bambooHat, underHat, type BambooHat } from "../bamboo-hat";
import { BAMBOO, INK, TEA } from "./cloth";

/** The wide hat of the tea hills, a green cord under the chin. */
const HAT: Record<RedesignView, Omit<BambooHat, "tones" | "ink" | "bound">> = {
  down: { tip: [100, 26], rim: { left: 37, right: 163, y: 67, bow: 7 } },
  left: { tip: [106, 27], rim: { left: 44, right: 168, y: 70, bow: 7 } },
  up: { tip: [100, 26], rim: { left: 37, right: 163, y: 67, bow: 9 } },
};
/** The cord, down each cheek. */
const CORD: Partial<Record<RedesignView, string>> = {
  down: "M58 74Q59 100 75 117M142 74Q141 100 125 117",
  left: "M124 78Q126 100 112 119",
};
export const hat = (dir: RedesignView) => (k: Kit) => {
  const made: BambooHat = {
      ...HAT[dir],
      tones: BAMBOO,
      ink: INK,
      bound: TEA.base,
    },
    cord = CORD[dir];
  return (
    (cord ? line(cord, INK, 4) + line(cord, TEA.base, 2.2) : "") +
    (dir === "up" ? "" : k.cut(underHat(k, made, INK), headPast(dir, -1.6))) +
    bambooHat(k, made)
  );
};
