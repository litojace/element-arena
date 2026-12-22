/**
 * Dozy Heights' painted pictures (chapter 4; docs/story-scenery.md): which
 * there are, and their sizes. Each view's painter is a file of its own; the
 * light they are painted in is data (heights-light.ts).
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { nightBridge, nightSky } from "./heights-bridge";
import { sleepBubble } from "./heights-bubble";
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
import { DAWN, DUSK, NIGHT } from "./heights-light";
import { MORTAR_BOX, mortar } from "./heights-mortar";
import { BOWL_BOX, mochiBowl } from "./heights-mochi";
import { nest } from "./heights-nest";
import { WISP_BOX, nightmareWisp } from "./heights-nightmare";
import { observatoryRoom, slitSky } from "./heights-observatory";
import { POND_BOX, dreamtPond, pasture } from "./heights-pasture";
import { roofTops } from "./heights-roof";
import { RAIL_SIZE, shipRail } from "./heights-ship";
import { MOON } from "./heights-sky";
import { SPARKS_BOX, starSparks } from "./heights-sparks";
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

const lostDream = (of: SmallDream): ScenePicture => ({
  ...DREAM_BOX,
  scale: 0.6,
  paint: (c) => smallDream(c, of, DUSK),
});

export const HEIGHTS_SET = {
  id: "heights",
  pictures: {
    "heights-far": big((c) => wideFar(c, DUSK), true),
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
    "heights-sparks": { ...SPARKS_BOX, scale: 1.4, paint: starSparks },
    "heights-night": big((c) => nightSky(c, NIGHT), true),
    "heights-bridge": big((c) => nightBridge(c, NIGHT)),
    "heights-mortar": {
      ...MORTAR_BOX,
      scale: 1.6,
      paint: (c) => mortar(c, NIGHT),
    },
    "heights-nest": big((c) => nest(c, NIGHT, 0.24)),
    "heights-nest-dawn": big((c) => nest(c, DAWN)),
    // (All soft: half its size shows the same.)
    "heights-nightmare": { ...WISP_BOX, scale: 0.8, paint: nightmareWisp },
    "heights-mochi-bowl": {
      ...BOWL_BOX,
      scale: 2,
      paint: (c) => mochiBowl(c, NIGHT),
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
