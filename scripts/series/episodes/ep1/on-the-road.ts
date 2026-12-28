/** Episode 1, the road: one very slow step, and one very fast delivery. */
import type { SceneScript } from "../../engine/scene";
import { LOOK, ROOT_X } from "./the-road";

export const ROAD = {
  /** Mossloth's step, and what goes by its nose. */
  lifts: 0.5,
  steps: 1.75,
  whoosh: 1.75,
  /** Cuts: along with Voltkit, along with both, the root. */
  glides: 2.6,
  backwards: 5.2,
  sees: 6.95,
  warns: 7.1,
  toRoot: 8.7,
  looksBack: 9.05,
  /** A toe goes in under the root; a moment later the rest flies over it. */
  trip: 9.4,
  flies: 9.62,
  /** How fast the two of them go, looking at each other. */
  speed: 112,
  seconds: 11.7,
} as const;
const along = (x: number, zoom: number) => ({ x, y: LOOK, zoom });
const cut = (at: number, view: { x: number; y: number; zoom: number }) => ({
  at,
  until: at,
  view,
});
/** The camera beside the two of them, when the picture cuts to the root. */
const AT_ROOT = ROOT_X - 104;
/** The camera runs along at one speed. */
const run = (
  at: number,
  until: number,
  view: { x: number; y: number; zoom: number },
) => ({ at, until, view, steady: true });

export const ON_THE_ROAD: SceneScript = {
  name: "ep1-on-the-road",
  seconds: ROAD.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [ROAD.glides, ROAD.backwards, ROAD.toRoot],
  lines: [
    {
      id: "here-we-come",
      who: "voltkit",
      text: "Last door, here we come!",
      at: 2.75,
      until: 5.05,
      said: "shouted",
    },
    {
      id: "root",
      who: "pyranda",
      text: "Volt! Root!",
      at: ROAD.warns,
      until: 8.62,
      said: "shouted",
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "happy" },
      { from: ROAD.looksBack, mood: "surprised", sudden: true },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: ROAD.sees, mood: "surprised", sudden: true },
    ],
    // One step takes all it has.
    mossloth: [
      { from: 0, mood: "determined" },
      { from: ROAD.whoosh + 0.3, mood: "normal" },
    ],
  },
  camera: [
    cut(0, along(1362, 2.75)),
    { at: 0, until: ROAD.glides, view: along(1366, 2.85) },
    cut(ROAD.glides, along(1330, 2.62)),
    run(ROAD.glides, ROAD.backwards, along(1830, 2.62)),
    cut(
      ROAD.backwards,
      along(AT_ROOT - ROAD.speed * (ROAD.toRoot - ROAD.backwards), 2.16),
    ),
    run(ROAD.backwards, ROAD.toRoot, along(AT_ROOT, 2.16)),
    cut(ROAD.toRoot, along(ROOT_X - 38, 2.12)),
    {
      at: ROAD.flies,
      until: ROAD.flies + 0.8,
      view: along(ROOT_X - 32, 2.12),
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: ROAD.seconds, loud: 0.8 },
    { kind: "slow-step", at: 1.45 },
    { kind: "glide", at: ROAD.whoosh - 0.25, for: 1 },
    { kind: "glide", at: ROAD.glides, for: ROAD.trip - ROAD.glides },
    {
      kind: "steps",
      at: ROAD.backwards,
      for: ROAD.trip + 0.2 - ROAD.backwards,
      loud: 0.7,
    },
    { kind: "trip", at: ROAD.trip },
    { kind: "jump", at: ROAD.flies },
  ],
  outdoors: [{ from: 0, to: ROAD.seconds }],
  music: [{ from: 0, to: ROAD.trip, piece: "off-we-go", stops: true }],
};
