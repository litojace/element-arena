/**
 * Pillarfoot's square (scenery/paint/square.ts), and the same square asleep
 * (scenery/paint/shutters.ts): every house shut till the pillar rings, the
 * Coliseum's gate shut till its Keeper opens it.
 *
 * The cast stands at 9 to 19. The Humming Pillar is a panel's own prop: its
 * foot is given there, a little higher than the feet of whoever is before it.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** The paving, up to the nearest houses' feet. */
const FLOOR: Floor = { eye: 44, wall: 26 };

const FAR: ScenePiece[] = [
  { picture: "square-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
  { picture: "vale-birds", anchor: "flock", motion: "glide" },
];
/** (Its place: GATE_BOX in scenery/paint/shutters.ts.) */
const GATE_SHUT: ScenePiece = {
  picture: "square-gate-shut",
  box: { x: 2019, y: 442, w: 102, h: 64 },
};
const FAR_SHUT: ScenePiece[] = [FAR[0], GATE_SHUT, ...FAR.slice(1)];
const DOOR: ScenePiece = { picture: "square-door", anchor: "left" };

/** The houses shut, until all their shutters fly open at `at` ms. */
const shutTill = (at: number): ScenePiece => ({
  picture: "square-shutters",
  until: at,
  over: 160,
});

/** When the pillar is bonked in each scene that wakes the village, ms. */
export const WAKES_AT = 560;

export const SQUARE_BACKDROPS = {
  /** From a doorway, everyone up. */
  square: {
    layers: { far: FAR, mid: [{ picture: "square-mid" }], near: [DOOR] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** The week it overslept: nobody is up, and the Coliseum is shut. */
  "square-asleep": {
    layers: {
      far: FAR_SHUT,
      mid: [{ picture: "square-mid" }, { picture: "square-shutters" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** From a doorway, the morning the pillar rings again. */
  "square-wakes": {
    layers: {
      far: FAR,
      mid: [{ picture: "square-mid" }, shutTill(WAKES_AT)],
      near: [DOOR],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** Told, not seen: how every morning used to go. */
  "square-told": {
    layers: {
      far: FAR,
      mid: [
        { picture: "square-mid" },
        shutTill(1800),
        { picture: "memory-haze" },
      ],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** Told, not seen: this week. */
  "square-told-asleep": {
    layers: {
      far: FAR_SHUT,
      mid: [
        { picture: "square-mid" },
        { picture: "square-shutters" },
        { picture: "memory-haze" },
      ],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
