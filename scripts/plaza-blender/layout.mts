/*
 * What Blender needs of the Plaza, in the game's own px: the shared map
 * (packages/shared/src/plaza.ts) and the box each sprite is drawn in
 * (painted/manifest.json). Nothing is measured twice: a bench that moves on
 * the map moves in the picture.
 *
 *   npx tsx scripts/plaza-blender/layout.mts <work folder>
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as map from "../../packages/shared/src/plaza";

const work = process.argv[2];
if (!work) throw new Error("layout.mts: say which work folder to write to");
const manifest = JSON.parse(
  readFileSync(
    new URL(
      "../../apps/client/src/plaza/painted/manifest.json",
      import.meta.url,
    ),
    "utf8",
  ),
);
mkdirSync(work, { recursive: true });
writeFileSync(
  join(work, "layout.json"),
  JSON.stringify({
    square: map.PLAZA_SQUARE,
    fountain: map.PLAZA_FOUNTAIN,
    pond: map.PLAZA_POND,
    dock: map.PLAZA_DOCK,
    track: map.PLAZA_TRACK,
    pitch: map.PLAZA_PITCH,
    walk: map.PLAZA_WALK,
    gate: map.PLAZA_GATE,
    pads: map.PLAZA_PADS,
    paths: map.PLAZA_PATHS,
    landings: map.PLAZA_LANDINGS,
    trees: map.PLAZA_TREES,
    bushes: map.PLAZA_BUSHES,
    rocks: map.PLAZA_ROCKS,
    lamps: map.PLAZA_LAMPS,
    benches: map.PLAZA_BENCHES,
    board: map.PLAZA_BOARD,
    floodlights: map.PLAZA_FLOODLIGHTS,
    // The map board is put together in the scene (plaza-scene.ts mapBoard);
    // its box is written there.
    sprites: {
      "map-board": { w: 168, h: 190, ax: 84, ay: 182 },
      ...manifest.sprites,
    },
  }),
);
