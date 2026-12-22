/**
 * Dozy Heights' painted pictures (chapter 4; docs/story-scenery.md). The
 * wide view: the floating town over the sea of cloud, seen from an airship
 * coming in, at dusk (heights-light.ts DUSK).
 */
import { sleepBubble } from "./heights-bubble";
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import { shipDeck } from "./heights-deck";
import { PERCH_BOX, perch, portDock } from "./heights-dock";
import { observatory, observatoryShade } from "./heights-dome";
import {
  DREAM_BOX,
  dreamGlass,
  dreamInside,
  dreamOfLotus,
} from "./heights-dream";
import { fence, sheepCloud } from "./heights-field";
import { duskShade, groundShade } from "./heights-form";
import { DUSK, type HeightsLight } from "./heights-light";
import { nestFromAfar } from "./heights-nest-far";
import { POND_BOX, dreamtPond, pasture } from "./heights-pasture";
import { roofTops } from "./heights-roof";
import { RAIL_SIZE, shipRail } from "./heights-ship";
import {
  cloudSea,
  cotton,
  MOON,
  crescentMoon,
  dome,
  starField,
  streaks,
  wisp,
  type Moon,
} from "./heights-sky";
import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  ropeBridge,
  step,
  type Stone,
} from "./heights-stones";
import {
  broom,
  dock,
  house,
  houseShade,
  puffTree,
  streetLamp,
  washing,
  type House,
} from "./heights-town";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

// ── the wide view's plan ──
//
// The narrowest panel (a desktop's, about 2.4:1) shows the middle 0.2 to 0.8
// of the width: every stone the story names lies inside it.

const PORT: Stone = {
  x: W * 0.35,
  y: 640,
  rx: 400,
  ry: 58,
  depth: 190,
  seed: 11,
  crystals: [
    { at: 0.7, down: 0.3, shards: 4, size: 1.15, lean: 0.25 },
    { at: 0.84, down: 0.18, shards: 2, size: 0.7, lean: -0.3 },
  ],
  // Under Zest's broom.
  bare: { at: 0.77, wide: 0.09 },
};
const TERRACE: Stone = {
  x: W * 0.32,
  y: 566,
  rx: 245,
  ry: 22,
  depth: 90,
  seed: 14,
};
const FIELD: Stone = {
  x: W * 0.561,
  y: 668,
  rx: 262,
  ry: 46,
  depth: 150,
  seed: 23,
  crystals: [{ at: 0.36, down: 0.45, shards: 5, size: 1.05, lean: -0.18 }],
};
const HILL: Stone = {
  x: W * 0.722,
  y: 604,
  rx: 216,
  ry: 32,
  depth: 170,
  seed: 37,
  crystals: [{ at: 0.63, down: 0.3, shards: 3, size: 1.25, lean: 0.32 }],
};
/** The sheep cloud that turns in its sleep, in its picture's own box. */
const STIRRER = {
  x: on(FIELD, 0.02, 0.42)[0],
  y: on(FIELD, 0.02, 0.42)[1],
  size: 104,
  seed: 64,
};
const STIR_BOX = { w: 160, h: 110 } as const;
const NEST = { x: W * 0.566, y: 356, w: 430 };

const HOUSES: readonly House[] = [
  {
    x: 996,
    y: 566,
    s: 74,
    roof: "sky",
    pattern: "stripes",
    seed: 1,
    far: 0.18,
  },
  {
    x: 1116,
    y: 562,
    s: 66,
    roof: "butter",
    pattern: "dots",
    seed: 2,
    far: 0.2,
  },
  {
    x: 1242,
    y: 568,
    s: 78,
    roof: "lilac",
    pattern: "quilt",
    chimney: "bare",
    seed: 3,
    far: 0.18,
  },
  {
    x: 1036,
    y: 640,
    s: 132,
    roof: "rose",
    pattern: "stripes",
    chimney: "nightcap",
    seed: 4,
  },
  { x: 1246, y: 626, s: 112, roof: "mint", pattern: "dots", seed: 5 },
  {
    x: 1446,
    y: 636,
    s: 138,
    roof: "butter",
    pattern: "quilt",
    chimney: "bare",
    seed: 6,
  },
];

function sky(c: Ctx, light: HeightsLight, moon?: Moon) {
  dome(c, light);
  starField(c, light, moon);
  streaks(c, light);
  crescentMoon(c, light, moon);
  cloudSea(c, light);
}

function far(c: Ctx, light: HeightsLight) {
  sky(c, light);
  nestFromAfar(c, NEST.x, NEST.y, NEST.w, light);
  // Two banks of cloud that hold the Deck up.
  cotton(c, NEST.x - 190, NEST.y + 150, 44, 61, light, 0.35);
  cotton(c, NEST.x + 170, NEST.y + 164, 52, 62, light, 0.35);
}

function port(c: Ctx, light: HeightsLight) {
  // The terrace behind, then the town's own stone in front of it.
  floatingStone(c, TERRACE, light);
  const back = HOUSES.slice(0, 3),
    front = HOUSES.slice(3);
  onTop(c, TERRACE, () =>
    duskShade(c, (s) => back.forEach((h) => houseShade(s, h, light))),
  );
  puffTree(c, 931, 566, 84, 2, light, 0.18);
  back.forEach((h) => house(c, h, light));
  puffTree(c, 1324, 568, 92, 3, light, 0.18);
  floatingStone(c, PORT, light);
  // The street along the front, and the way up from the dock.
  flagPath(
    c,
    [
      on(PORT, -0.94, 0.3),
      on(PORT, -0.4, 0.42),
      on(PORT, 0.2, 0.36),
      on(PORT, 0.93, 0.18),
    ],
    26,
    light,
    5,
  );
  onTop(c, PORT, () =>
    duskShade(c, (s) => {
      front.forEach((h) => houseShade(s, h, light));
      for (const [x, y, w] of [
        [1146, 628, 40],
        [1598, 640, 50],
        [904, 646, 44],
      ])
        groundShade(s, x, y, w, 70, light);
    }),
  );
  puffTree(c, 1146, 628, 118, 5, light);
  puffTree(c, 1598, 640, 146, 4, light);
  puffTree(c, 904, 646, 126, 6, light);
  front.forEach((h) => house(c, h, light));
  washing(c, [1310, 556], [1370, 560], light, 8);
  meadow(c, PORT, 330, light, (_x, y) => y > PORT.y + 34);
  streetLamp(c, 1152, 668, 104, light, 1);
  streetLamp(c, 1350, 664, 100, light, -1);
  // Zest's, mid-sweep: planted and leaning back on Zest, who leans on it
  // (the comic stands Zest in front of it).
  broom(c, 1552, 662, 112, -34, light);
  dock(c, [886, 676], [646, 742], 46, light);
  // Cloud round the feet of its posts.
  for (const [x, y, s] of [
    [658, 850, 46],
    [816, 806, 36],
    [738, 830, 42],
  ])
    cotton(c, x, y, s, x, light, 0.5);
}

function sheepField(c: Ctx, light: HeightsLight) {
  floatingStone(c, FIELD, light);
  const rim = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (1.06 + (i / 12) * 0.88);
    return [Math.cos(a) * 0.9, Math.sin(a) * 0.86] as const;
  });
  fence(c, FIELD, rim, 34, light);
  puffTree(c, ...on(FIELD, 0.62, -0.5), 118, 7, light);
  meadow(c, FIELD, 300, light);
  // Spread so that every sleeping face shows.
  const flock: [number, number, number, -1 | 1][] = [
    [-0.28, -0.55, 74, 1],
    [0.42, -0.5, 72, -1],
    [-0.62, 0.1, 88, -1],
    [0.62, 0.16, 88, 1],
  ];
  // (The nearest one, STIRRER, is a picture of its own: it turns in its
  // sleep.)
  onTop(c, FIELD, () =>
    duskShade(c, (s) =>
      flock.forEach(([u, v, size]) => {
        const [x, y] = on(FIELD, u, v);
        groundShade(s, x, y, size, 34, light);
      }),
    ),
  );
  onTop(c, FIELD, () =>
    duskShade(c, (s) =>
      groundShade(s, STIRRER.x, STIRRER.y, STIRRER.size, 34, light),
    ),
  );
  flock.forEach(([u, v, size, dir], i) =>
    sheepCloud(c, ...on(FIELD, u, v), size, 60 + i, light, dir),
  );
}

function observatoryHill(c: Ctx, light: HeightsLight) {
  floatingStone(c, HILL, light);
  flagPath(
    c,
    [on(HILL, -0.9, 0.25), on(HILL, -0.3, 0.5), on(HILL, 0.12, 0.25)],
    22,
    light,
    9,
  );
  const [x, y] = on(HILL, 0.06, 0.0);
  onTop(c, HILL, () =>
    duskShade(c, (s) => observatoryShade(s, x, y, 176, light)),
  );
  puffTree(c, ...on(HILL, 0.66, -0.2), 112, 9, light);
  observatory(c, x, y, 176, light);
  meadow(
    c,
    HILL,
    220,
    light,
    (px, py) => Math.abs(px - x) > 110 || py > y + 14,
  );
  streetLamp(c, ...on(HILL, -0.56, 0.3), 92, light, 1);
}

function mid(c: Ctx, light: HeightsLight) {
  // Marble steps from the hill's near edge up to the Nest's own balcony:
  // over our eyes seen from beneath, smaller as they climb away.
  const steps = 6;
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = NEST.x + NEST.w / 2 + 30 + 160 * t ** 1.4,
      y = NEST.y + 14 + 214 * t;
    step(c, x, y, 36 + 40 * t, light, {
      under: y < HY,
      far: 0.12 + (1 - t) * 0.2,
    });
  }
  observatoryHill(c, light);
  ropeBridge(c, on(FIELD, 0.93, 0.0), on(HILL, -0.95, 0.15), 26, light, 0.85);
  port(c, light);
  sheepField(c, light);
  ropeBridge(c, on(PORT, 0.95, 0.12), on(FIELD, -0.95, 0.05), 22, light, 1);
  // Cloud drawn up round the stones' hanging points.
  for (const [s, w, seed] of [
    [PORT, 700, 71],
    [FIELD, 460, 72],
    [HILL, 360, 73],
  ] as const)
    wisp(c, s.x, s.y + s.ry + s.depth + 6, w, seed, light);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HEIGHTS_SET = {
  id: "heights",
  pictures: {
    "heights-far": big((c) => far(c, DUSK), true),
    "heights-sky": big(
      // Turned right, away from the Cloud Deck: the moon is further left.
      (c) => sky(c, DUSK, { ...MOON, x: W * 0.335 }),
      true,
    ),
    "heights-mid": big((c) => mid(c, DUSK)),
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
    "heights-bubble": { w: 60, h: 60, scale: 2, paint: sleepBubble },
    "heights-sheep": {
      ...STIR_BOX,
      // Sharper: a small picture, seen at the camera's closest.
      scale: 1.4,
      paint: (c) =>
        sheepCloud(
          c,
          STIR_BOX.w / 2,
          STIR_BOX.h - 12,
          STIRRER.size,
          STIRRER.seed,
          DUSK,
        ),
    },
  },
} satisfies ScenerySet;
