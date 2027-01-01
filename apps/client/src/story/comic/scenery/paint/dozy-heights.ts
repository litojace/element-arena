/**
 * Dozy Heights' painted pictures (chapter 4; docs/story-scenery.md): what lies
 * over its places, which are modeled in Blender (scripts/comic-blender/heights_*).
 * Each painter is a file of its own; the light they are painted in is data
 * (heights-light.ts).
 */
import { glare, GLARE_BOX } from "./heights-glare";
import { sleepBubble } from "./heights-bubble";
import {
  DREAM_BOX,
  dreamGlass,
  dreamInside,
  dreamOfLotus,
  smallDream,
  type SmallDream,
} from "./heights-dream";
import { BELL_BOX, handBell } from "./heights-hand-bell";
import { DAWN, DUSK, NIGHT } from "./heights-light";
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
import {
  SMALL_BOX,
  WISP_BOX,
  nightmareWisp,
  smallNightmare,
} from "./heights-nightmare";
import { POND_BOX, dreamtPond } from "./heights-pasture";
import { SPARKS_BOX, starSparks } from "./heights-sparks";
import { CHART_BOX, starChart } from "./heights-star-chart";
import { cupOfTea, TEA_BOX } from "./heights-tea";
import { type ScenePicture, type ScenerySet } from "./scene-picture";

const lostDream = (of: SmallDream): ScenePicture => ({
  ...DREAM_BOX,
  scale: 0.6,
  paint: (c) => smallDream(c, of, DUSK),
});

export const DOZY_HEIGHTS_SET = {
  id: "dozy-heights",
  pictures: {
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
    "heights-star-chart": {
      ...CHART_BOX,
      scale: 1.4,
      paint: (c) => starChart(c, DUSK),
    },
    "heights-sparks": { ...SPARKS_BOX, scale: 1.4, paint: starSparks },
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
    "heights-tea": {
      ...TEA_BOX,
      scale: 2,
      paint: (c) => cupOfTea(c, NIGHT),
    },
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
  },
} satisfies ScenerySet;
