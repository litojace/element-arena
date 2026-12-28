// Its skeleton: its own face, ribbons, cap and brazier on the battle's frame.
import { comesOut } from "../kit/edge";
import { vec, type Pt } from "../kit/view";
import { ARM_POSE_NAMES } from "../../boss-lumiwick-shape";
import { SIDES, TODAY, type LumiBuild } from "../lumiwick/skeleton";
import { shoulderAt } from "./arms";
import { topOf } from "./cloth";
import { eyesAt } from "./eyes";
import { PARTS } from "./parts";
import {
  BOWL,
  EYE,
  FOOT,
  SKINS,
  VIEWS,
  fromBehind,
  placeIn,
  ridgeAt,
  seated,
} from "./shape";
import { TEMPER } from "./temper";

/** The balloon's outline: the same from every side. */
function paperEdge(): Pt[] {
  const STEPS = 30,
    side = (way: 1 | -1) =>
      Array.from({ length: STEPS + 1 }, (_, i) => {
        const y = FOOT + ((SKINS.full.top - FOOT) * i) / STEPS;
        return seated({ x: way * ridgeAt("full", y), y: -y });
      });
  return [...side(1), ...side(-1).reverse()];
}
const BEHIND = -1;
/** Brought down, its heart hangs open at the rim, the foot clear under it. */
const OPEN_HEART = BOWL.rim + 24;
export const BUILD: LumiBuild = {
  at: TODAY.at.map((today, view) => ({
    ...today,
    crown: seated({ x: 0, y: -topOf("full").y }),
    heart: seated({ x: 0, y: -OPEN_HEART }),
    shL: shoulderAt(view, "L"),
    shR: shoulderAt(view, "R"),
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
      ? comesOut(
          paperEdge(),
          placeIn(view, vec(0, EYE.y, ridgeAt("full", EYE.y))),
          view,
        )
      : undefined,
  ),
  parts: PARTS,
  temper: TEMPER,
  shade: true,
  // Clear of its cap and pennant.
  starsUp: 78,
  // Its coals.
  fire: VIEWS.map(() => seated({ x: 0, y: -BOWL.rim - 14 })),
};
