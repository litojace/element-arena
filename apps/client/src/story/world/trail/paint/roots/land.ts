/**
 * The finale's trail (land.ts says what the two layers are): the road where
 * chapter 1 began, by night, then over the rim of Pangrove's hole and down
 * its tunnel, cut open so we see in, and through the hall under the Coliseum,
 * past the Spire's foot, to the old stair. Under the turf the picture is
 * opaque: no sky shows there. All of it is painted once, plainly; light.ts
 * lights it, dim until First Tussle is won (`before`), then awake.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import type { TrailLand } from "../land";
import { paintProps } from "../prop-paint";
import { roadYAt } from "../../trail-layout";
import { SHOWN_H, TRAIL_H, type TrailFrame } from "../trail-frame";
import { placeScenes, roadHalf, type Placement } from "../trail-placement";
import { road } from "../trail-road";
import { nightFar, wokenFar } from "./far";
import { caveFloor, untrodden } from "./floor";
import { behind } from "./behind";
import { court } from "./court";
import { hallBack, hallRoots } from "./hall";
import { asleep, awake } from "./light";
import { beams } from "./moonbeams";
import { NEAR_ROOTS, nearEdge, nearShade } from "./near-edge";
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
import { edgeAt, under } from "./rim";
import { ROOTS_ROAD } from "./road-look";
import { rubble } from "./spire";
import { runnels } from "./runnels";
import { stepsDown } from "./steps-down";
import { tunnelWall } from "./tunnel";
import { ROOTS_BEHIND, pools, veins } from "./veins";
import { bandsOverStair, nestAt } from "./wake";
import { approach } from "./old-stair";
import { stairFall } from "./stair-fall";

/** Where the road goes through the hole's rim: from its north to its south. */
function wayIn(frame: TrailFrame): Way {
  const y = roadYAt(frame.layout.bends, edgeAt(MIDWAY) / TRAIL_H) * TRAIL_H,
    half = roadHalf(y) + 3;
  return [y - half, y + half];
}
/** About how high up the road is there. */
const MIDWAY = 545;

/** Whether a thing stands above ground, west of the cut. */
const outside = (p: Placement) => p.x < edgeAt(p.y);

/** Everything under the turf, plainly lit. */
function underground(
  c: Ctx,
  frame: TrailFrame,
  placements: readonly Placement[],
  won: boolean,
) {
  const way = wayIn(frame);
  c.save();
  under(c, frame.w);
  c.clip();
  hallBack(c, frame.w);
  tunnelWall(c);
  underRoof(c);
  caveFloor(c, frame);
  road(c, frame.layout.bends, frame.w, ROOTS_ROAD);
  untrodden(c, frame.w);
  stepsDown(c, frame);
  approach(c);
  if (!won) stairFall(c);
  court(c);
  runnels(c);
  hallRoots(c);
  if (won) nestAt(c);
  mouthShade(c, SHOWN_H);
  overhead(c);
  paintProps(c, placements);
  nearEdge(c);
  sod(c, SHOWN_H, way);
  c.restore();
  return way;
}

function ground(c: Ctx, frame: TrailFrame, won: boolean) {
  const { placements } = placeScenes(frame);
  nightRoad(c, frame, placements.filter(outside));
  const down = placements.filter((p) => !outside(p));
  const way = underground(c, frame, down, won);
  if (won) awake(c, frame);
  else asleep(c, frame);
  c.save();
  under(c, frame.w);
  c.clip();
  beams(c);
  if (won) {
    behind(
      c,
      (front) => {
        rubble(front);
        paintProps(front, down);
      },
      () => {
        pools(c);
        veins(c, frame.w, ROOTS_BEHIND);
      },
    );
    // These pass in front of the stones, and their light with them.
    veins(c, frame.w, NEAR_ROOTS);
    bandsOverStair(c);
  }
  nearShade(c, frame.w);
  c.restore();
  turf(c, SHOWN_H, NIGHT_TURF, way);
  spill(c, SHOWN_H);
}

export const ROOTS_LAND: TrailLand = {
  far: wokenFar,
  ground: (c, frame) => ground(c, frame, true),
  before: {
    far: nightFar,
    ground: (c, frame) => ground(c, frame, false),
  },
};
