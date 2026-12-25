import type { RedesignView } from "../../../../champion-redesign/registry";
import { commandFlag, type CommandFlag } from "../../props/command-flag";
import type { Kit } from "../../types";

/** Its four command flags: a pair behind each shoulder, fanned out past the head. */
const GREEN = "#2f9a55",
  YELLOW = "#f2c230",
  BLUE = "#2f6fc4",
  RED = "#dc2f2f";
const FANNED: readonly CommandFlag[] = [
  { color: YELLOW, foot: [94, 136], tip: [16, 44], hang: [4, 90] },
  { color: GREEN, foot: [92, 138], tip: [-2, 86], hang: [6, 132] },
  { color: BLUE, foot: [106, 136], tip: [184, 44], hang: [196, 90] },
  { color: RED, foot: [108, 138], tip: [202, 86], hang: [194, 132] },
];
const PROFILE: readonly CommandFlag[] = [
  { color: BLUE, foot: [110, 134], tip: [168, 32], hang: [186, 78] },
  { color: GREEN, foot: [111, 135], tip: [184, 52], hang: [194, 98] },
  { color: YELLOW, foot: [112, 136], tip: [196, 74], hang: [197, 118] },
  { color: RED, foot: [113, 138], tip: [204, 98], hang: [190, 138] },
];
export const flags = (dir: RedesignView) => (k: Kit) =>
  (dir === "left" ? PROFILE : FANNED)
    .map((flag, i) => commandFlag(k, `flag${i}`, flag))
    .join("");
