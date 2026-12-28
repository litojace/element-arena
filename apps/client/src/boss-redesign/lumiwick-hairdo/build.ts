// Its skeleton: today's anchors, so its effects start where they do, with its
// own face, streamers, hair and parts on them.
import { comesOut } from "../kit/edge";
import { ARM_POSE_NAMES } from "../../boss-lumiwick-shape";
import { SIDES, TODAY, type LumiBuild } from "../lumiwick/skeleton";
import { holdAt } from "./arm-parts";
import { eyesAt } from "./eyes";
import { PARTS } from "./parts";
import { EYE, VIEWS, fromBehind, placeIn, seated, skinAt } from "./shape";
import { TEMPER } from "./temper";
import { vec, type Pt } from "../kit/view";

/** The lantern's outline: the same from every side. */
function paperEdge(): Pt[] {
  const side = (way: 1 | -1) =>
    Array.from({ length: 25 }, (_, i) => {
      const y = 30 + i * 5.5;
      return seated({ x: way * skinAt(y), y: -y });
    });
  return [...side(1), ...side(-1).reverse()];
}
const BEHIND = -1;
export const BUILD: LumiBuild = {
  at: TODAY.at.map((today, view) => ({
    ...today,
    shL: holdAt(view, "L"),
    shR: holdAt(view, "R"),
  })),
  // The arms work out which way is up themselves.
  lifts: VIEWS.map(() => ({ L: 1, R: 1 })),
  depth: VIEWS.map(() =>
    Object.fromEntries(
      SIDES.flatMap((side) =>
        ARM_POSE_NAMES.map((pose) => [side + pose, BEHIND]),
      ),
    ),
  ),
  eyes: [0, 1, 2].map((view) => eyesAt(view).map(seated)),
  gaze: VIEWS.map((_, view) =>
    fromBehind(view)
      ? comesOut(paperEdge(), placeIn(view, vec(0, EYE.y, skinAt(EYE.y))), view)
      : undefined,
  ),
  parts: PARTS,
  temper: TEMPER,
  shade: true,
  // Clear of its hair.
  starsUp: 88,
  fire: VIEWS.map(() => seated({ x: 0, y: -205 })),
};
