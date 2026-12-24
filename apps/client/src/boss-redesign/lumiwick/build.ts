// Lumiwick's skeleton in the redesign: today's anchors, so its effects start
// where they do, with its own face, ribbons and parts on them.
import { eyesAt } from "./face";
import { PARTS } from "./parts";
import { endAt, jointAt, nearness } from "./ribbon";
import { LANTERN_VIEWS, knotAt } from "./shape";
import { SIDES, TODAY, type LumiBuild, type Side } from "./skeleton";
import { TEMPER } from "./temper";
import { ARM_POSE_NAMES } from "../../boss-lumiwick-shape";

const spot = (view: number, side: Side) => {
  const { x, y } = LANTERN_VIEWS[view].at(knotAt(side));
  return { x, y };
};
export const BUILD: LumiBuild = {
  at: TODAY.at.map((today, view) => ({
    ...today,
    shL: spot(view, "L"),
    shR: spot(view, "R"),
  })),
  lifts: LANTERN_VIEWS.map((_, view) => {
    const way = (side: Side) =>
      jointAt(view, "rest", side).x + endAt(view, "rest", side).x < 0 ? 1 : -1;
    return { L: way("L"), R: way("R") };
  }),
  depth: LANTERN_VIEWS.map((_, view) =>
    Object.fromEntries(
      SIDES.flatMap((side) =>
        ARM_POSE_NAMES.map((pose) => [side + pose, nearness(view, pose, side)]),
      ),
    ),
  ),
  eyes: [0, 1, 2].map(eyesAt),
  parts: PARTS,
  temper: TEMPER,
  shade: true,
};
