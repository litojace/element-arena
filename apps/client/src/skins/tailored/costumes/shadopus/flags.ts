import type { RedesignView } from "../../../../champion-redesign/registry";
import { commandFlag, type CommandFlag } from "../../props/command-flag";
import type { Kit } from "../../types";

/** Its four command flags: a pair behind each shoulder, fanned out past the head. */
const GREEN = "#2f9a55",
  YELLOW = "#f2c230",
  BLUE = "#2f6fc4",
  RED = "#dc2f2f";
const FANNED: readonly CommandFlag[] = [
  { color: YELLOW, foot: [94, 136], tip: [22, 48], hang: [10, 92] },
  { color: GREEN, foot: [92, 138], tip: [6, 90], hang: [10, 132] },
  { color: BLUE, foot: [106, 136], tip: [178, 48], hang: [190, 92] },
  { color: RED, foot: [108, 138], tip: [194, 90], hang: [190, 132] },
];
const PROFILE: readonly CommandFlag[] = [
  { color: BLUE, foot: [110, 134], tip: [166, 40], hang: [182, 82] },
  { color: GREEN, foot: [111, 135], tip: [180, 57], hang: [189, 100] },
  { color: YELLOW, foot: [112, 136], tip: [190, 78], hang: [191, 118] },
  { color: RED, foot: [113, 138], tip: [196, 100], hang: [184, 137] },
];
export const flags = (dir: RedesignView) => (k: Kit) =>
  (dir === "left" ? PROFILE : FANNED)
    .map((flag, i) => commandFlag(k, `flag${i}`, flag))
    .join("");
