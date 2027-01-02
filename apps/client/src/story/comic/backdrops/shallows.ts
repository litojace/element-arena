/**
 * Pearlwater Shallows (chapter 2; modeled in scripts/comic-blender,
 * what lies over a place painted by scenery/paint/shallows*.ts),
 * from the morning the tide goes out to the night after:
 *
 * - by day: the opening's view of the whole bay (`shallows-wide`); the
 *   boardwalk close, over the Flats bare or flooded; the Wreck's side;
 * - in the evening: the frozen pool, the marsh, the Lagoon Court and its
 *   one island, dry or with the water back, and Driftdock with its boats
 *   home;
 * - at night: the Idol Steps, and the view east from the idol's top.
 *
 * A thing that comes, goes or moves on its own place in the scene (the
 * surge, the tide coming back, the tea bell, the garden's lanterns) is a
 * piece here, timed from the panel's start. One a panel puts where it likes
 * is the panel's own prop.
 */
import {
  LANTERNS,
  LANTERN_HEART,
  LANTERN_SIZE,
} from "../scenery/shallows-lanterns";
import { FRAME, HORIZON } from "../scenery/vale-frame";
import type { Backdrop, Floor, SceneBox, ScenePiece } from "./backdrop";
import { ENDS, FLOOR } from "./shallows-ground";

const CLOUDS: ScenePiece = {
  picture: "shallows-clouds",
  anchor: "top",
  motion: "drift",
};
// The idol out on the reef grows as the places come nearer to it.
const DAY: ScenePiece[] = [{ picture: "shallows-far" }, CLOUDS];
const DAY_AT_WRECK: ScenePiece[] = [{ picture: "shallows-far-wreck" }, CLOUDS];
const EVENING: ScenePiece[] = [{ picture: "shallows-dusk" }];
const EVENING_AT_COURT: ScenePiece[] = [{ picture: "shallows-dusk-court" }];
const NIGHTFALL: ScenePiece[] = [{ picture: "shallows-nightfall" }];
const NIGHT: ScenePiece[] = [{ picture: "shallows-night" }];

/** The tide comes in (panel 2): the Flats lie under water behind the long
 *  wave (chapters/chapter-2-opening.ts). */
const TIDE_COVERS: ScenePiece = {
  picture: "shallows-flood",
  at: 1100,
  over: 900,
};
/** The tide comes back over the court's floor in steps, from the wall, round
 *  the sides and up to the island's foot; ahead of the water the sand turns
 *  dark (scripts/comic-blender/lagoon_court/tide_in.py draws them). */
const COURT_FLOOR: SceneBox = { x: 0, y: 590, w: FRAME.w, h: 310 };
const WET_SAND: readonly ScenePiece[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  picture: `shallows-wet-${n}`,
  box: COURT_FLOOR,
}));
const COURT_WATER: readonly ScenePiece[] = [1, 2].map((n) => ({
  picture: `shallows-return-${n}`,
  box: COURT_FLOOR,
}));
const TIDE_IN = [
  ...WET_SAND.map((step, n) => ({ ...step, at: 300 + 600 * n, over: 1100 })),
  { ...COURT_WATER[0], at: 1500, over: 2800 },
  { ...COURT_WATER[1], at: 3500, over: 3100 },
];

/** Over the idol, Tidelotl's column of water and the bubble it swells into,
 *  which pops. */
const KINGS_COLUMN: ScenePiece = {
  picture: "shallows-column",
  // (Its foot on the roof of the idol's keep.)
  box: { x: 1747, y: 6, w: 358, h: 369 },
  at: 700,
  over: 500,
  until: 2400,
};

/** The garden's lanterns, lit, on the night picture drawn at `at`, `scale`
 *  times its size. */
const lanternsLit = ({ x, y, scale } = { x: 0, y: 0, scale: 1 }) =>
  LANTERNS.map(([k, up, size]) => ({
    picture: "shallows-lantern" as const,
    box: {
      x: x + (k * FRAME.w - (LANTERN_SIZE.w / 2) * size) * scale,
      y: y + (HORIZON * FRAME.h - up - LANTERN_HEART * size) * scale,
      w: LANTERN_SIZE.w * size * scale,
      h: LANTERN_SIZE.h * size * scale,
    },
  }));
/** They go out one by one, left to right (panel 16). */
const LANTERNS_GO_OUT = { first: 800, each: 400, fade: 500 } as const;
const LANTERNS_OUT: ScenePiece[] = lanternsLit().map((lantern, i) => ({
  ...lantern,
  until: LANTERNS_GO_OUT.first + i * LANTERNS_GO_OUT.each,
  over: LANTERNS_GO_OUT.fade,
  always: true,
}));
/** The night, nearer: `scale` times its size and `x` along, the far shore at
 *  the height it always is. */
const nearNight = (x: number, scale: number) => ({
  x,
  y: HORIZON * FRAME.h * (1 - scale),
  scale,
});
const nightSky = ({ x, y, scale }: ReturnType<typeof nearNight>) => ({
  picture: "shallows-night" as const,
  box: { x, y, w: FRAME.w * scale, h: FRAME.h * scale },
});
/** Close on the note (panel 15): the moon is out of the shot, so no bubble
 *  cuts it. */
const NIGHT_NEAR = nearNight(-1170, 1.25);
/** Past the moon on the widest panel, too: a recap has its lines there. */
const NIGHT_PAST_MOON = nearNight(-1505, 1.42);

/** The broken road, a little to the right: room for three on its near end,
 *  and the idol still whole at the other side. */
const ROAD_BOX = { x: 110, y: 0, w: FRAME.w, h: FRAME.h } as const;

/** The court's pool from its wall, 2.6 times nearer: its far edge across the
 *  middle. The picture is that part of `shallows-below` and a little round it
 *  (scripts/comic-blender/court_from_above/near.py). */
const POOL_NEAR = { x: -72, y: -20, w: 3744, h: 936 } as const;
/** The landing off to the right, the water open for a boat (after 16). */
const LANDING_ASIDE = { x: 760, y: 0, w: FRAME.w, h: FRAME.h } as const;

/** One painted ground the cast stands on, under a sky, with what is near. */
const place = (
  far: readonly ScenePiece[],
  mid: string,
  floor?: Floor,
  near?: ScenePiece,
): Backdrop => ({
  layers: { far, mid: [{ picture: mid }], ...(near && { near: [near] }) },
  ground: "painted",
  ...(floor && { floor }),
});

export const SHALLOWS_BACKDROPS = {
  "shallows-wide": {
    ...place(DAY, "shallows-wide", FLOOR.dock, {
      picture: "shallows-ladder",
      anchor: "left",
    }),
    groundEnds: ENDS.dock,
  },
  // The boardwalk (panels 2 to 4a).
  "shallows-low-tide": {
    ...place(
      [...DAY, { picture: "shallows-ebb" }],
      "shallows-dock",
      FLOOR.dockClose,
    ),
    groundEnds: ENDS.dock,
  },
  // Two Echoes in the bakery's boat, its side over them (4b).
  "shallows-stowaways": {
    layers: {
      far: [...DAY, { picture: "shallows-ebb" }],
      mid: [
        { picture: "shallows-dock" },
        {
          picture: "shallows-roof-boat",
          box: { x: 2244, y: 70, w: 400, h: 160 },
          front: true,
        },
      ],
    },
    ground: "painted",
    floor: FLOOR.dockClose,
    groundEnds: ENDS.dock,
  },
  "shallows-surging": {
    ...place(
      [...DAY, { picture: "shallows-ebb" }, KINGS_COLUMN, TIDE_COVERS],
      "shallows-dock",
      FLOOR.dockClose,
    ),
    groundEnds: ENDS.dock,
  },
  // After T1, the bakery's buns cooling in front (4).
  "shallows-bakery": {
    ...place(
      [...DAY, { picture: "shallows-ebb" }],
      "shallows-dock",
      FLOOR.dockClose,
      { picture: "shallows-sill", anchor: "left" },
    ),
    groundEnds: ENDS.dock,
  },
  "shallows-flooded": {
    ...place(
      [...DAY, { picture: "shallows-flood" }],
      "shallows-dock",
      FLOOR.dockClose,
    ),
    groundEnds: ENDS.dock,
  },
  "shallows-flooded-close": {
    ...place(
      [{ picture: "shallows-far-soft" }, { picture: "shallows-flood-soft" }],
      "shallows-dock-soft",
    ),
  },
  // Driftdock's end, the Flats open past it (4), and far out on them (5).
  "shallows-dock-end": {
    ...place(
      [...DAY, { picture: "shallows-ebb" }],
      "shallows-dock-end",
      FLOOR.dockEnd,
    ),
    groundEnds: ENDS.dockEnd,
  },
  "shallows-flats": place(DAY, "shallows-ebb"),
  // The Wreck (5, 6), the frozen pool (7), the marsh (7a, 9).
  "shallows-wreck": {
    ...place(DAY_AT_WRECK, "shallows-wreck", FLOOR.wreck),
    groundEnds: ENDS.wreck,
  },
  "shallows-pool": {
    ...place(EVENING, "shallows-pool", FLOOR.pool, {
      picture: "shallows-reed",
      anchor: "left",
      motion: "sway",
    }),
  },
  "shallows-marsh": {
    ...place(EVENING, "shallows-marsh", FLOOR.marsh),
  },
  "shallows-seedlings": {
    ...place(EVENING, "shallows-marsh", FLOOR.marsh, {
      picture: "shallows-pot",
      anchor: "left",
    }),
  },
  // The Lagoon Court (8, 10 to 13).
  "shallows-court-close": {
    ...place([{ picture: "shallows-dusk-soft" }], "shallows-court-soft"),
  },
  // The road to it, and the ice that mends it (before 10).
  "shallows-road": {
    layers: {
      far: [{ picture: "shallows-dusk-open", box: ROAD_BOX }],
      mid: [
        { picture: "shallows-road", box: ROAD_BOX },
        { picture: "shallows-road-ice", box: ROAD_BOX, at: 1500, over: 700 },
      ],
    },
    ground: "painted",
    floor: FLOOR.road,
    groundEnds: ENDS.wall,
  },
  // Straight down into it from the top of its wall; and near.
  "shallows-below": {
    layers: {
      mid: [{ picture: "shallows-below" }, { picture: "shallows-rim" }],
    },
    ground: "painted",
  },
  "shallows-below-close": {
    layers: { mid: [{ picture: "shallows-below-near", box: POOL_NEAR }] },
    ground: "painted",
  },
  "shallows-rim": {
    layers: {
      far: [{ picture: "shallows-dusk-soft" }],
      near: [{ picture: "shallows-rim-front" }],
    },
    ground: "none",
  },
  // At the idol's own foot: no second one out at sea.
  "shallows-throne": {
    ...place(
      [{ picture: "shallows-dusk-open" }],
      "shallows-throne",
      FLOOR.throne,
    ),
    groundEnds: ENDS.wall,
  },
  "shallows-court": {
    ...place(EVENING_AT_COURT, "shallows-court", FLOOR.court),
  },
  "shallows-island": {
    ...place(EVENING_AT_COURT, "shallows-island", FLOOR.island),
    groundEnds: ENDS.island,
  },
  // The water comes back round it, slowly (12), and is back (13).
  "shallows-island-rising": {
    layers: {
      far: EVENING_AT_COURT,
      mid: [{ picture: "shallows-island" }, ...TIDE_IN],
    },
    ground: "painted",
    floor: FLOOR.island,
    groundEnds: ENDS.island,
  },
  "shallows-island-tide": {
    layers: {
      far: EVENING_AT_COURT,
      mid: [{ picture: "shallows-island" }, ...WET_SAND, ...COURT_WATER],
    },
    ground: "painted",
    floor: FLOOR.island,
    groundEnds: ENDS.island,
  },
  // Driftdock with the tide in (14), and the night (15, 16).
  "shallows-evening": {
    layers: {
      far: [
        ...NIGHTFALL,
        // The pearl on the idol's brow brightens as its note rings.
        {
          picture: "shallows-glow",
          box: { x: 1716, y: 191, w: 420, h: 420 },
          at: 1000,
          over: 900,
        },
      ],
      mid: [{ picture: "shallows-evening" }],
      near: [
        { picture: "shallows-bell-arm", anchor: "left" },
        {
          picture: "shallows-bell",
          anchor: "left",
          rung: { at: 500, hook: { x: 64.5, y: 21.8 } },
        },
      ],
    },
    ground: "painted",
    floor: FLOOR.dock,
    light: "late",
    groundEnds: ENDS.dock,
  },
  "shallows-idol-steps": {
    ...place(
      [...NIGHT, ...lanternsLit()],
      "shallows-idol-steps",
      FLOOR.landing,
    ),
    light: "moon",
    groundEnds: ENDS.landing,
  },
  "shallows-idol-note": {
    ...place(
      [nightSky(NIGHT_NEAR), ...lanternsLit(NIGHT_NEAR)],
      "shallows-idol-steps",
      FLOOR.landing,
    ),
    light: "moon",
    groundEnds: ENDS.landing,
  },
  // The view east while its lanterns still burn; and as they go out.
  // (A recap's: past the moon, where its lines are.)
  "shallows-idol-top-moonless": {
    ...place([nightSky(NIGHT_PAST_MOON)], "shallows-idol-top", FLOOR.idolTop),
    light: "moon",
  },
  "shallows-idol-top-lit": {
    ...place([...NIGHT, ...lanternsLit()], "shallows-idol-top", FLOOR.idolTop),
    light: "moon",
  },
  "shallows-night-boat": {
    layers: {
      far: NIGHT,
      mid: [{ picture: "shallows-idol-steps", box: LANDING_ASIDE }],
    },
    ground: "painted",
    floor: FLOOR.landing,
    light: "moon",
  },
  "shallows-idol-top": {
    ...place([...NIGHT, ...LANTERNS_OUT], "shallows-idol-top", FLOOR.idolTop),
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
