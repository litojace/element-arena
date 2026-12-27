/**
 * Astrabun's mortar (chapter 4, "Pound Through the Night"): the very one
 * Snoozaku's dream ends on (keepers/snoozaku-dream-pieces.ts), at a
 * champion's size, among the fighters. A knock rocks it and its mochi gives;
 * Reduce motion leaves it standing.
 */
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { beginMapFrame, mapAtlas } from "../../raid-map-atlas";
import {
  MORTAR_DEEP,
  MORTAR_PIECES,
  mochiGive,
} from "../keepers/snoozaku-dream-pieces";
import type { BodyDrawing } from "./body-drawing";

/** Its size here against the dream's, whose player stands on it. */
const SIZE = 0.62;
/** Texels per unit of its drawing: sharp on the densest phone's canvas. */
const TEXELS = 1.6;
/** How far a knock tips it (radians), and for how long (s). */
const ROCK = { tip: 0.07, lasts: 0.35 };

const atlasOf = (scene: Phaser.Scene) =>
  mapAtlas(scene, "story-mortar", () => [...MORTAR_PIECES], TEXELS);

/** How far it is tipped this long after a knock: over, back, and still. */
export function rockAt(since: number) {
  const u = since / ROCK.lasts;
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 3) * (1 - u) * ROCK.tip;
}

export const MORTAR_BODY: BodyDrawing = {
  prepare(scene) {
    atlasOf(scene);
  },
  ready: (scene) => !!atlasOf(scene),
  draw({ state, layerAt, x, y, time, reduced }) {
    const layer = layerAt("mortar", y);
    const pieces = beginMapFrame(layer, atlasOf(layer.scene))?.over;
    const hitAt = state.story?.escort?.hitAt;
    const since = reduced || hitAt === undefined ? Infinity : time - hitAt;
    const rot = rockAt(since);
    // It tips on its foot, so its rim swings.
    const foot = y + WORLD_ART.fighterFeet * SIZE;
    const rim = {
      x: x + Math.sin(rot) * MORTAR_DEEP * SIZE,
      y: foot - Math.cos(rot) * MORTAR_DEEP * SIZE,
    };
    pieces?.put("dreamMortar", rim.x, rim.y, { s: SIZE, rot });
    pieces?.put("dreamMochi", rim.x, rim.y + 3 * SIZE, {
      s: SIZE,
      rot,
      ...mochiGive(since),
    });
  },
};
