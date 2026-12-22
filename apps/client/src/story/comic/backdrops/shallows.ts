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
 * What moves by itself in a panel (the waves, the bell, a lantern going
 * out) is not here: the panel places it.
 */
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
  "shallows-island-tide": {
    layers: {
      far: EVENING_AT_COURT,
      mid: [{ picture: "shallows-island" }, { picture: "shallows-return" }],
    },
    ground: "painted",
  },
  // Driftdock with the tide in (14), and the night (15, 16).
  "shallows-evening": place(NIGHTFALL, "shallows-evening"),
  "shallows-idol-steps": place(NIGHT, "shallows-idol-steps"),
  "shallows-idol-top": place(NIGHT, "shallows-idol-top"),
} satisfies Record<string, Backdrop>;
