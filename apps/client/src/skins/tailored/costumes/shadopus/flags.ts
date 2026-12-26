import { line, mirrored, type Pt } from "../../../../champion-redesign/kit";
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
/** Facing left, the pair behind its own left shoulder is the nearer one,
 * and leans lower, so that every color shows. */
const PROFILE: readonly CommandFlag[] = [
  { color: YELLOW, foot: [110, 134], tip: [166, 40], hang: [182, 82] },
  { color: GREEN, foot: [111, 135], tip: [180, 57], hang: [189, 100] },
  { color: BLUE, foot: [112, 136], tip: [190, 78], hang: [191, 118] },
  { color: RED, foot: [113, 138], tip: [196, 100], hang: [184, 137] },
];
/**
 * From behind each pair changes sides with the body, and the staves end at the
 * shoulders, clear of the phoenix.
 */
const turned = ([x, y]: Pt): Pt => [200 - x, y];
const BEHIND = FANNED.map(({ foot, tip, hang, color }): CommandFlag => {
  const up = (axis: 0 | 1) =>
    +(foot[axis] + (tip[axis] - foot[axis]) * 0.15).toFixed(1);
  return {
    color,
    foot: turned([up(0), up(1)]),
    tip: turned(tip),
    hang: turned(hang),
  };
});
/** The red cloth that binds a pair of staves to the armor, on the viewer's right. */
const holder = (k: Kit, name: string) => {
  const shape =
    "M112.6 119.6Q117.4 116.8 122 121.6Q125.4 127 123.4 133.4Q119 137.6 113.6 134.6Q109.6 128 112.6 119.6Z";
  return k.form(
    shape,
    k.linear(
      name,
      [111, 122, 124, 132],
      [
        [0, "#ff8a6b"],
        [0.5, RED],
        [1, "#8a1428"],
      ],
    ),
    line("M108 124.6Q118 121.6 127 127M108 131Q117 128 126 133", YELLOW, 1.7),
  );
};
const FLAGS: Record<RedesignView, readonly CommandFlag[]> = {
  down: FANNED,
  left: PROFILE,
  up: BEHIND,
};
export const flags = (dir: RedesignView) => (k: Kit) =>
  FLAGS[dir].map((flag, i) => commandFlag(k, `flag${i}`, flag)).join("") +
  (dir === "up" ? holder(k, "holdR") + mirrored(holder(k, "holdL")) : "");
