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
import { PLAZA_SCALE } from "../../apps/client/src/plaza/plaza-surround";
import { pitchAds } from "../../apps/client/src/plaza/plaza-pitch-art";
import {
  STAGE_BULBS,
  WALK_BULBS,
} from "../../apps/client/src/plaza/plaza-scene-layout";
import { houseShadows } from "../../apps/client/src/plaza/plaza-still-shadows";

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

/** A cherry's own trunks, beside the birch's it shares today. */
const cherryTrunks = Object.fromEntries(
  Object.entries(manifest.sprites)
    .filter(([key]) => /^trunk:\d+:1$/.test(key))
    .map(([key, box]) => [
      key.replace(/1$/, "2"),
      { ...(box as object), file: undefined },
    ]),
);

/** The hurdles, painted by the scene itself today: each one's box, its
 * first foot at the anchor (plaza-scene.ts drawHurdle). */
const hurdles = Object.fromEntries(
  map.PLAZA_HURDLE_SEGMENTS.map(([a, b], i) => {
    const pad = 26,
      tall = PLAZA_SCALE.hurdle,
      x0 = Math.min(a.x, b.x) - pad,
      y0 = Math.min(a.y, b.y) - tall - pad;
    return [
      `hurdle:${i}`,
      {
        w: Math.ceil(Math.max(a.x, b.x) + pad - x0),
        h: Math.ceil(Math.max(a.y, b.y) + pad - y0),
        ax: a.x - x0,
        ay: a.y - y0,
        across: [b.x - a.x, b.y - a.y],
        tall,
      },
    ];
  }),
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
    stage: map.PLAZA_STAGE,
    walk: map.PLAZA_WALK,
    led: map.PLAZA_LED,
    stageBulbs: STAGE_BULBS,
    walkBulbs: WALK_BULBS,
    ads: pitchAds(map.PLAZA_PITCH),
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
    leader: map.PLAZA_LEADER,
    photo: map.PLAZA_PHOTO,
    floodlights: map.PLAZA_FLOODLIGHTS,
    houseShadows: houseShadows(),
    // The map board is put together in the scene (plaza-scene.ts mapBoard);
    // its box is written there.
    sprites: {
      "map-board": { w: 168, h: 190, ax: 84, ay: 182 },
      scoreboard: { w: 260, h: 162, ax: 130, ay: 152 },
      ...cherryTrunks,
      ...hurdles,
      ...manifest.sprites,
    },
  }),
);
