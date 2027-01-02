/*
 * What Blender needs of the Plaza, in the game's own px: the shared map
 * (packages/shared/src/plaza.ts) and the box each sprite is drawn in
 * (painted/manifest.json). Nothing is measured twice: a bench that moves on
 * the map moves in the picture.
 * layout.mts writes it into the work folder.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as map from "../../packages/shared/src/plaza";
import {
  BAKED,
  LIVE,
  PARK,
  PLAZA_MARGIN,
  PLAZA_SCALE,
  RIVER,
  type SurroundProp,
} from "../../apps/client/src/plaza/plaza-surround";
import { pitchAds } from "../../apps/client/src/plaza/plaza-pitch-art";
import {
  STAGE_BULBS,
  WALK_BULBS,
} from "../../apps/client/src/plaza/plaza-scene-layout";
import {
  houseShadows,
  stillShadows,
} from "../../apps/client/src/plaza/plaza-still-shadows";

const edgeBoxes = JSON.parse(
  readFileSync(new URL("./edge-boxes.json", import.meta.url), "utf8"),
);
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

/** What stands past the map's edge, where nobody can pass behind it: cut.py
 * lays its pictures into the ground. Each one's sprites, where their anchor
 * goes and how large (plaza-surround-art.ts drawProp). */
const TREES: Record<string, [leaves: string, stem: number, fruit?: string]> = {
  round: ["green", 0],
  mint: ["mint", 0],
  lime: ["lime", 1],
  autumn: ["autumn", 0],
  apple: ["green", 0, "#e8413a"],
  cherry: ["cherry", 2],
};
function pictures(p: SurroundProp): [key: string, up: number, k: number][] {
  const size = Math.round(p.s * 8) / 8;
  switch (p.kind) {
    case "tree": {
      const kind = Object.keys(TREES)[p.v % 6]!,
        [leaves, stem, fruit] = TREES[kind]!,
        tall = Math.round(58 * size),
        wide = Math.round(150 * size);
      return [
        [`trunk:${tall}:${stem}`, -4, 1],
        [`can:${leaves}:${wide}:${50 + (p.v % 5)}:${fruit}`, tall - 14, 1],
      ];
    }
    case "pine":
      return [[`pine:${Math.round(96 * size)}:${40 + (p.v % 4)}`, -4, 1]];
    case "bush": {
      const kind = p.v % 3 ? "green" : "flower";
      return [
        [`bush:${kind}:${60 + (p.v % 6)}:${Math.round(70 * p.s)}`, -4, 1],
      ];
    }
    case "rock":
      return [[`rock:${70 + (p.v % 4)}:${Math.round(46 * p.s)}`, -4, 1]];
    case "gazebo":
      return [["park:gazebo", 0, p.s]];
    case "picnic":
      return [[`park:picnic:${p.v % 4}`, 0, p.s]];
    case "bench":
      return [["bench", -4, p.s]];
    case "lamp":
      return [["lamp", -4, PLAZA_SCALE.lamp * p.s]];
    case "balloon":
      return []; // its shade alone: it floats, drawn every frame
  }
}

/** What the map's edge alone needs: laid into the ground, never loaded by
 * the game, so its boxes are kept in edge-boxes.json. */
const drawn = new Set(LIVE.flatMap((p) => pictures(p).map(([key]) => key)));
const onlyInTheGround = [
  ...new Set(BAKED.flatMap((p) => pictures(p).map(([key]) => key))),
].filter((key) => !drawn.has(key) && !/^(trunk|bench|lamp)/.test(key));

/** The lane south of the gate and the circle it ends in, paved like the
 * Plaza's own paths. */
const lane = {
  pts: [
    [map.PLAZA_GATE.x, map.PLAZA_GATE.y],
    [map.PLAZA_GATE.x, PARK.circle.y],
  ],
  w: PARK.lane.x1 - PARK.lane.x0,
};

/** Where everything on the map is. */
const places = {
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
  paths: [...map.PLAZA_PATHS, lane],
  landings: [...map.PLAZA_LANDINGS, PARK.circle],
  size: [map.PLAZA.width, map.PLAZA.height],
  margin: PLAZA_MARGIN,
  river: RIVER,
  circle: PARK.circle,
  onlyInTheGround,
  around: BAKED.map((p) => ({ ...p, pictures: pictures(p) })),
  trees: map.PLAZA_TREES,
  bushes: map.PLAZA_BUSHES,
  rocks: map.PLAZA_ROCKS,
  lamps: map.PLAZA_LAMPS,
  benches: map.PLAZA_BENCHES,
  board: map.PLAZA_BOARD,
  leader: map.PLAZA_LEADER,
  photo: map.PLAZA_PHOTO,
  photoCamera: map.PLAZA_PHOTO_CAMERA,
  cafe: map.PLAZA_CAFE,
  // The gantry's posts at the lane's two edges (plaza-scene.ts).
  start: {
    x: map.PLAZA_TRACK.cx,
    far: map.PLAZA_TRACK.cy - map.PLAZA_TRACK.ro[1] - 4,
    near: map.PLAZA_TRACK.cy - map.PLAZA_TRACK.ri[1] + 4,
  },
  floodlights: map.PLAZA_FLOODLIGHTS,
  stillShadows: stillShadows(),
  houseShadows: houseShadows(),
};

/** One mark for where everything is: the ground's entry in the manifest keeps
 * the one it was modeled with, so a bench that moves on the map without a new
 * picture fails tests/unit/plaza-painted.test.ts. */
export const placesMark = createHash("sha256")
  .update(JSON.stringify(places))
  .digest("hex")
  .slice(0, 16);

// The map board is put together in the scene (plaza-scene.ts mapBoard);
// its box is written there.
export const layout = {
  ...places,
  placesMark,
  sprites: {
    "map-board": { w: 168, h: 190, ax: 84, ay: 182 },
    scoreboard: { w: 260, h: 162, ax: 130, ay: 152 },
    footbridge: { w: 92, h: 224, ax: 46, ay: 216 },
    truck: { w: 340, h: 200, ax: 175, ay: 184 },
    chalkboard: { w: 92, h: 116, ax: 46, ay: 106 },
    leaderboard: { w: 206, h: 278, ax: 103, ay: 266 },
    gantry: { w: 208, h: 314, ax: 104, ay: 176 },
    "photo-camera": { w: 90, h: 120, ax: 42, ay: 104 },
    ...cherryTrunks,
    ...edgeBoxes,
    ...manifest.sprites,
    ...hurdles,
    // Room for the pen round its edge.
    "dock:106:38": { w: 116, h: 64, ax: 4, ay: 4 },
  },
};
