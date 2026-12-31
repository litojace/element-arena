// Lumiwick's skeleton in the redesign: today's anchors, so its effects start
// where they do, with its own face, ribbons and parts on them.
import { comesOut } from "../kit/edge";
import { vec, type Pt } from "../kit/view";
import { eyesAt } from "./face";
import { PARTS } from "./parts";
import { endAt, jointAt, nearness } from "./ribbon";
import { EYE, LANTERN_VIEWS, PAPER, knotAt } from "./shape";
import { SIDES, TODAY, type LumiBuild, type Side } from "./skeleton";
import { TEMPER } from "./temper";
import { ARM_POSE_NAMES } from "../../boss-lumiwick-shape";

const spot = (view: number, side: Side) => {
  const { x, y } = LANTERN_VIEWS[view].at(knotAt(side));
  return { x, y };
};
/** The lantern's outline: the same from every side. */
function paperEdge(): Pt[] {
  const { top, bottom, radius } = PAPER,
    V = LANTERN_VIEWS[0],
    side = (way: 1 | -1) =>
      Array.from({ length: 25 }, (_, i): Pt => {
        const y = top + ((bottom - top) * i) / 24;
        return V.at(vec(way * radius(y, 0), y, 0));
      });
  return [...side(1), ...side(-1).reverse()];
}
/** Between its eyes, on the far side of the paper. */
const eyesBehind = (view: number): Pt => ({
  x: LANTERN_VIEWS[view].at(vec(0, EYE.y, PAPER.radius(EYE.y, 0))).x,
  y: eyesAt(0)[0].y,
});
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
  gaze: LANTERN_VIEWS.map((_, view) =>
    view < 3 ? undefined : comesOut(paperEdge(), eyesBehind(view), view),
  ),
  parts: PARTS,
  temper: TEMPER,
  shade: true,
};
