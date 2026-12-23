/**
 * Dozy Heights' painted pictures (chapter 4; docs/story-scenery.md): which
 * there are, and their sizes. Each view's painter is a file of its own; the
 * light they are painted in is data (heights-light.ts).
 */
import { SHIP_SIDE } from "../../backdrops/dozy-heights-ground";
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import {
  balcony,
  balconyAtNight,
  nearSide,
  glare,
  GLARE_BOX,
  townFromNest,
} from "./heights-balcony";
import { nightBridge, nightSky } from "./heights-bridge";
import { sleepBubble } from "./heights-bubble";
import { crossing } from "./heights-crossing";
import { shipDeck } from "./heights-deck";
import { PERCH_BOX, perch, portDock } from "./heights-dock";
import {
  DREAM_BOX,
  dreamGlass,
  dreamInside,
  dreamOfLotus,
  smallDream,
  type SmallDream,
} from "./heights-dream";
import {
  BELL_BOX,
  WHIRL_BOX,
  cloudWhirl,
  cloudsBelow,
  handBell,
  portEdge,
} from "./heights-edge";
import { eyepiece } from "./heights-eyepiece";
import {
  DAWN,
  DUSK,
  FIRST_LIGHT,
  NIGHT,
  type HeightsLight,
} from "./heights-light";
import {
  CLOSE_BOX,
  LOGBOOK_BOX,
  PENCIL_BOX,
  logbook,
  logbookClose,
  pencil,
} from "./heights-logbook";
import { LOG_BOX, MORTAR_BOX, log, mochiHeap, mortar } from "./heights-mortar";
import { BOWL_BOX, MOCHI_BOX, mochiBowl, oneMochi } from "./heights-mochi";
import { nest } from "./heights-nest";
import {
  SMALL_BOX,
  WISP_BOX,
  nightmareWisp,
  smallNightmare,
} from "./heights-nightmare";
import { observatoryRoom, slitSky } from "./heights-observatory";
import { POND_BOX, dreamtPond, pasture } from "./heights-pasture";
import { roofTops } from "./heights-roof";
import { RAIL_SIZE, shipRail } from "./heights-ship";
import { MOON } from "./heights-sky";
import { SPARKS_BOX, starSparks } from "./heights-sparks";
import { CHART_BOX, starChart } from "./heights-star-chart";
import { cupOfTea, TEA_BOX } from "./heights-tea";
import {
  STIR_BOX,
  openSky,
  paintStirrer,
  wideFar,
  wideMid,
} from "./heights-wide";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

/** The sunrise from the Nest: the sun just over the clouds, by the crescent. */
const NEST_DAWN: HeightsLight = { ...DAWN, glowAt: [0.655, 0.5] };

const lostDream = (of: SmallDream): ScenePicture => ({
  ...DREAM_BOX,
  scale: 0.6,
  paint: (c) => smallDream(c, of, DUSK),
});

export const DOZY_HEIGHTS_SET = {
  id: "dozy-heights",
  pictures: {
    "heights-dusk": big((c) => wideFar(c, DUSK), true),
    "heights-sky": big(
      // Turned right, away from the Cloud Deck: the moon is further left.
      (c) => openSky(c, DUSK, { ...MOON, x: W * 0.335 }),
      true,
    ),
    "heights-mid": big((c) => wideMid(c, DUSK)),
    "heights-rail": {
      ...RAIL_SIZE,
      scale: DEN_SCALE,
      paint: (c) => shipRail(c, DUSK),
    },
    "heights-deck": big((c) => shipDeck(c, DUSK)),
    // Sharper: seen close, both.
    "heights-logbook": {
      ...LOGBOOK_BOX,
      scale: 2.4,
      paint: (c) => logbook(c, DUSK),
    },
    "heights-logbook-close": {
      ...CLOSE_BOX,
      scale: 2.4,
      paint: (c) => logbookClose(c, DUSK),
    },
    "heights-pencil": {
      ...PENCIL_BOX,
      scale: 2.4,
      paint: (c) => pencil(c, DUSK),
    },
    "heights-dock": big((c) => portDock(c, DUSK)),
    // Sharper: panel 3 pans in on it.
    "heights-perch": {
      ...PERCH_BOX,
      scale: 1.4,
      paint: (c) => perch(c, DUSK),
    },
    "heights-roof": big((c) => roofTops(c, DUSK)),
    // Sharper: seen close.
    "heights-dream-in": {
      ...DREAM_BOX,
      scale: 1.4,
      paint: (c) => dreamInside(c, DUSK),
    },
    "heights-dream": {
      ...DREAM_BOX,
      scale: 1.4,
      paint: (c) => dreamGlass(c, DUSK),
    },
    "heights-crossing": big((c) => crossing(c, DUSK)),
    "heights-field": big((c) => pasture(c, DUSK)),
    "heights-dream-lotus": {
      ...DREAM_BOX,
      scale: 1.4,
      paint: (c) => dreamOfLotus(c, DUSK),
    },
    "heights-pond": {
      ...POND_BOX,
      scale: 1.4,
      paint: (c) => dreamtPond(c, DUSK),
    },
    "heights-below": big((c) => cloudsBelow(c, DUSK), true),
    "heights-edge": big((c) => portEdge(c, DUSK)),
    // (All soft: half its size shows the same.)
    "heights-whirl": {
      ...WHIRL_BOX,
      scale: 0.6,
      paint: (c) => cloudWhirl(c, DUSK),
    },
    "heights-slit-sky": big((c) => slitSky(c, DUSK), true),
    "heights-observatory": big((c) => observatoryRoom(c, DUSK)),
    "heights-star-chart": {
      ...CHART_BOX,
      scale: 1.4,
      paint: (c) => starChart(c, DUSK),
    },
    // Sharper: the camera goes in on its middle.
    "heights-eyepiece": { ...big(eyepiece, true), scale: 1.2 },
    "heights-sparks": { ...SPARKS_BOX, scale: 1.4, paint: starSparks },
    "heights-night": big((c) => nightSky(c, NIGHT), true),
    "heights-first-light": big((c) => nightSky(c, FIRST_LIGHT), true),
    "heights-bridge": big((c) => nightBridge(c, NIGHT)),
    "heights-mortar": {
      ...MORTAR_BOX,
      scale: 1.6,
      paint: (c) => mortar(c, NIGHT),
    },
    "heights-mortar-struck": {
      ...MORTAR_BOX,
      scale: 1.6,
      paint: (c) => mortar(c, NIGHT, "struck"),
    },
    "heights-mochi-heap": {
      ...MORTAR_BOX,
      scale: 1.6,
      paint: (c) => mochiHeap(c, NIGHT),
    },
    "heights-log": { ...LOG_BOX, scale: 1.6, paint: (c) => log(c, NIGHT) },
    "heights-nest": big((c) => nest(c, NIGHT, 0.24)),
    "heights-dawn": big((c) => openSky(c, NEST_DAWN), true),
    "heights-nest-dawn": big((c) => nest(c, DAWN)),
    "heights-town-dawn": big((c) => townFromNest(c, DAWN)),
    "heights-balcony": big((c) => balcony(c, DAWN)),
    "heights-hull": {
      w: SHIP_SIDE.w,
      h: SHIP_SIDE.h,
      scale: DEN_SCALE,
      paint: (c) => nearSide(c, DAWN),
    },
    "heights-tea": {
      ...TEA_BOX,
      scale: 2,
      paint: (c) => cupOfTea(c, NIGHT),
    },
    "heights-lookout": big((c) => balconyAtNight(c, NIGHT)),
    // (All soft.)
    "heights-glare": { ...GLARE_BOX, scale: 1, paint: glare },
    "heights-mortar-dawn": {
      ...MORTAR_BOX,
      scale: 1.2,
      paint: (c) => mortar(c, DAWN, "stepped"),
    },
    // (All soft: half its size shows the same.)
    "heights-nightmare": { ...WISP_BOX, scale: 0.8, paint: nightmareWisp },
    "heights-nightmare-small": {
      ...SMALL_BOX,
      scale: 2,
      paint: smallNightmare,
    },
    "heights-mochi-bowl": {
      ...BOWL_BOX,
      scale: 2,
      paint: (c) => mochiBowl(c, NIGHT),
    },
    "heights-mochi-dawn": {
      ...MOCHI_BOX,
      scale: 3,
      paint: (c) => oneMochi(c, DAWN),
    },
    "heights-hand-bell": {
      ...BELL_BOX,
      scale: 2,
      paint: (c) => handBell(c, DUSK),
    },
    "heights-lost-sheep": lostDream("sheep"),
    "heights-lost-home": lostDream("home"),
    "heights-lost-tree": lostDream("tree"),
    "heights-lost-moon": lostDream("moon"),
    "heights-lost-stars": lostDream("stars"),
    "heights-bubble": { w: 60, h: 60, scale: 2, paint: sleepBubble },
    "heights-sheep": {
      ...STIR_BOX,
      // Sharper: a small picture, seen at the camera's closest.
      scale: 1.4,
      paint: (c) => paintStirrer(c, DUSK),
    },
  },
} satisfies ScenerySet;
