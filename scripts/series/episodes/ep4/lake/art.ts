/** Everything of the lake, painted once for one hour. */
import { withRim } from "../../ep3/cast/rim-light";
import { DRIFTS } from "./pieces";
import { paintFarShore } from "./far-shore";
import { paintBanks } from "./fog";
import type { Hour } from "./hours";
import { paintBoat, paintFlag, paintHole, paintReeds } from "./ice-things";
import {
  paintBell,
  paintDoorFrame,
  paintDoorLeaf,
  paintMat,
} from "./lone-door";
import { PINES, REEDS } from "./map";
import { paintDrift, paintLamp, paintPine, paintSnowman } from "./shore-things";
import { paintSky } from "./sky";

export const paintLake = (hour: Hour) => ({
  sky: paintSky(hour),
  far: paintFarShore(),
  banks: paintBanks(hour),
  lamp: paintLamp(),
  snowman: paintSnowman(),
  /** Somebody else wears its carrot. */
  noNose: paintSnowman(false),
  pines: PINES.map(({ tall, seed }) => paintPine(tall, seed)),
  drifts: DRIFTS.map((_, i) => paintDrift(i * 7 + 3)),
  reeds: REEDS.map(({ seed }) => paintReeds(seed)),
  hole: paintHole(),
  flag: paintFlag(),
  boat: withRim(paintBoat(), hour.rim),
  door: {
    ...{ frame: paintDoorFrame(), leaf: paintDoorLeaf() },
    ...{ bell: paintBell(false), bellPulled: paintBell(true), mat: paintMat() },
  },
});
export type LakeArt = ReturnType<typeof paintLake>;
