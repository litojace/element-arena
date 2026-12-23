/**
 * The finale's trail (land.ts says what the two layers are): the road where
 * chapter 1 began, by night, then down Pangrove's tunnel, cut open so we see
 * in, and through the hall under the Coliseum to the Spire's foot. Under the
 * ground the picture is opaque to its top: no sky shows there. Until First
 * Tussle is won the hall is dim (`before`); then it wakes (wake.ts).
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import type { TrailLand } from "../land";
import { paintProps } from "../prop-paint";
import { roadYAt } from "../../trail-layout";
import { SHOWN_H, TRAIL_H, type TrailFrame } from "../trail-frame";
import { placeScenes, roadHalf, type Placement } from "../trail-placement";
import { road } from "../trail-road";
import { nightFar, wokenFar } from "./far";
import { caveFloor } from "./floor";
import { crackLight, hallBack, hallRoots } from "./hall";
import { NIGHT_TURF, nightRoad } from "./night-road";
import {
  mouthShade,
  overhead,
  sod,
  spill,
  turf,
  underRoof,
  type Way,
} from "./overhead";
import { edgeAt, under } from "./place";
import { ROOTS_ROAD } from "./road-look";
import { trunks, tunnelWall } from "./tunnel";
import { asleep, nestAt, woken } from "./wake";

/** Where the road goes through the cut's edge: from its north to its south. */
function wayIn(frame: TrailFrame): Way {
  const y = roadYAt(frame.layout.bends, edgeAt(MIDWAY) / TRAIL_H) * TRAIL_H,
    half = roadHalf(y) + 3;
  return [y - half, y + half];
}
/** About how high up the road is there. */
const MIDWAY = 594;

/** Whether a thing stands above ground, west of the cut. */
const outside = (p: Placement) => p.x < edgeAt(p.y);

function underground(
  c: Ctx,
  frame: TrailFrame,
  placements: readonly Placement[],
  awake: boolean,
) {
  c.save();
  under(c, frame.w);
  c.clip();
  hallBack(c);
  tunnelWall(c);
  underRoof(c);
  caveFloor(c, frame);
  road(c, frame.layout.bends, frame.w, ROOTS_ROAD);
  hallRoots(c);
  trunks(c);
  if (awake) nestAt(c);
  mouthShade(c, SHOWN_H);
  overhead(c);
  const way = wayIn(frame);
  sod(c, SHOWN_H, way);
  c.restore();
  turf(c, SHOWN_H, NIGHT_TURF, way);
  spill(c, SHOWN_H);
  paintProps(c, placements);
  crackLight(c);
}

function ground(c: Ctx, frame: TrailFrame, awake: boolean) {
  const { placements } = placeScenes(frame);
  nightRoad(c, frame, placements.filter(outside));
  underground(
    c,
    frame,
    placements.filter((p) => !outside(p)),
    awake,
  );
  if (awake) woken(c, frame);
  else asleep(c, frame);
}

export const ROOTS_LAND: TrailLand = {
  far: wokenFar,
  ground: (c, frame) => ground(c, frame, true),
  before: {
    far: nightFar,
    ground: (c, frame) => ground(c, frame, false),
  },
};
