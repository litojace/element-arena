/**
 * Pearlwater Shallows (chapter 2; painted by scenery/paint/shallows*.ts),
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
import type { Backdrop, ScenePiece } from "./backdrop";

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

/** The tide comes in (panel 2): the long wave nears from the horizon, and
 *  the Flats lie under water behind it. */
const TIDE_ROLLS_IN: ScenePiece[] = [
  { picture: "shallows-flood", at: 1100, over: 900 },
  {
    picture: "shallows-surge",
    box: { x: 0, y: 452, w: 3600, h: 330 },
    at: 100,
    over: 300,
    grow: {
      from: { x: 1, y: 0.06 },
      about: { x: 50, y: HORIZON * 100 },
      at: 200,
      ms: 1700,
    },
  },
];
/** Over the idol, Tidelotl's column of water and the bubble it swells into,
 *  which pops. */
const KINGS_COLUMN: ScenePiece = {
  picture: "shallows-column",
  box: { x: 1736, y: 6, w: 380, h: 392 },
  at: 700,
  over: 500,
  until: 2400,
};

/** The garden's lanterns, lit; they go out one by one, left to right. */
const LANTERNS_GO_OUT = { first: 800, each: 400, fade: 500 } as const;
const GARDEN_LANTERNS: ScenePiece[] = LANTERNS.map(([k, up, size], i) => ({
  picture: "shallows-lantern",
  box: {
    x: k * FRAME.w - (LANTERN_SIZE.w / 2) * size,
    y: HORIZON * FRAME.h - up - LANTERN_HEART * size,
    w: LANTERN_SIZE.w * size,
    h: LANTERN_SIZE.h * size,
  },
  until: LANTERNS_GO_OUT.first + i * LANTERNS_GO_OUT.each,
  over: LANTERNS_GO_OUT.fade,
  always: true,
}));

/** One painted ground the cast stands on, under a sky, with what is near. */
const place = (
  far: readonly ScenePiece[],
  mid: string,
  near?: ScenePiece,
): Backdrop => ({
  layers: { far, mid: [{ picture: mid }], ...(near && { near: [near] }) },
  ground: "painted",
});

export const SHALLOWS_BACKDROPS = {
  "shallows-wide": place(DAY, "shallows-wide", {
    picture: "shallows-ladder",
    anchor: "left",
  }),
  // The boardwalk (panels 2 to 4a).
  "shallows-low-tide": place(
    [...DAY, { picture: "shallows-ebb" }],
    "shallows-dock",
  ),
  "shallows-surging": place(
    [...DAY, { picture: "shallows-ebb" }, KINGS_COLUMN, ...TIDE_ROLLS_IN],
    "shallows-dock",
  ),
  // After T1, the bakery's buns cooling in front (4).
  "shallows-bakery": place(
    [...DAY, { picture: "shallows-ebb" }],
    "shallows-dock",
    { picture: "shallows-sill", anchor: "left" },
  ),
  "shallows-flooded": place(
    [...DAY, { picture: "shallows-flood" }],
    "shallows-dock",
  ),
  "shallows-flooded-close": place(
    [{ picture: "shallows-far-soft" }, { picture: "shallows-flood-soft" }],
    "shallows-dock-soft",
  ),
  // The Wreck (5, 6), the frozen pool (7), the marsh (7a, 9).
  "shallows-wreck": place(DAY_AT_WRECK, "shallows-wreck"),
  "shallows-pool": place(EVENING, "shallows-pool", {
    picture: "shallows-reed",
    anchor: "left",
    motion: "sway",
  }),
  "shallows-marsh": place(EVENING, "shallows-marsh"),
  "shallows-seedlings": place(EVENING, "shallows-marsh", {
    picture: "shallows-pot",
    anchor: "left",
  }),
  // The Lagoon Court (8, 10 to 13).
  "shallows-court-close": place(
    [{ picture: "shallows-dusk-soft" }],
    "shallows-court-soft",
  ),
  // At the idol's own foot: no second one out at sea.
  "shallows-throne": place(
    [{ picture: "shallows-dusk-open" }],
    "shallows-throne",
  ),
  "shallows-court": place(EVENING_AT_COURT, "shallows-court"),
  "shallows-island": place(EVENING_AT_COURT, "shallows-island"),
  // The water comes back round it, slowly (12), and is back (13).
  "shallows-island-rising": {
    layers: {
      far: EVENING_AT_COURT,
      mid: [
        { picture: "shallows-island" },
        { picture: "shallows-return", at: 600, over: 6000 },
      ],
    },
    ground: "painted",
    darkSky: true,
  },
  "shallows-island-tide": {
    layers: {
      far: EVENING_AT_COURT,
      mid: [{ picture: "shallows-island" }, { picture: "shallows-return" }],
    },
    ground: "painted",
  },
  // Driftdock with the tide in (14), and the night (15, 16).
  "shallows-evening": {
    layers: {
      far: [
        ...NIGHTFALL,
        // The pearl on the idol's brow brightens as its note rings.
        {
          picture: "shallows-glow",
          box: { x: 1716, y: 198, w: 420, h: 420 },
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
    light: "late",
    darkSky: true,
  },
  "shallows-idol-steps": {
    ...place(NIGHT, "shallows-idol-steps"),
    light: "moon",
  },
  "shallows-idol-top": {
    ...place([...NIGHT, ...GARDEN_LANTERNS], "shallows-idol-top"),
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
