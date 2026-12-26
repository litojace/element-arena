import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sakura, sakuraBud, sakuraTwig } from "../../props/sakura";
import type { Kit } from "../../types";
import { INK } from "./cloth";

/** A blossoming twig, tucked behind the left ear. */
interface Twig {
  wood: string;
  buds: readonly (readonly [at: Pt, turn: number])[];
  flowers: readonly (readonly [at: Pt, size: number, turn: number])[];
}
const TWIG: Record<RedesignView, Twig> = {
  down: {
    wood: "M149 84Q143 66 128 56Q115 48 99 50M133 59Q134 51 141 46",
    buds: [
      [[143, 43], 30],
      [[96, 50], -82],
    ],
    flowers: [
      [[111, 51], 0.5, 24],
      [[126, 56], 0.66, -10],
      [[142, 65], 0.84, 16],
    ],
  },
  left: {
    wood: "M124 86Q118 69 103 60Q90 52 75 55M108 63Q109 55 116 50",
    buds: [
      [[118, 47], 30],
      [[72, 56], -78],
    ],
    flowers: [
      [[86, 55.4], 0.5, 24],
      [[101, 60], 0.66, -10],
      [[116, 69], 0.84, 16],
    ],
  },
  up: {
    wood: "M51 84Q57 66 72 56Q85 48 101 50M67 59Q66 51 59 46",
    buds: [
      [[57, 43], -30],
      [[104, 50], 82],
    ],
    flowers: [
      [[89, 51], 0.5, -24],
      [[74, 56], 0.66, 10],
      [[58, 65], 0.84, -16],
    ],
  },
};
export const twig = (dir: RedesignView) => (k: Kit) => {
  const { wood, buds, flowers } = TWIG[dir];
  return (
    sakuraTwig(wood, INK) +
    buds.map(([at, turn]) => sakuraBud(at, turn, 0.9)).join("") +
    flowers.map(([at, size, turn]) => sakura(k, at, size, turn)).join("")
  );
};
