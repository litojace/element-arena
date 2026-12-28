/** Episode 1, the road: one very slow step, and one very fast delivery. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { LOOK, ROOT_X } from "./the-road";

export const ROAD = {
  /** Mossloth's step, and what goes by its nose. */
  lifts: 0.5,
  steps: 1.75,
  whoosh: 1.75,
  /** Cuts: along with Voltkit, along with both. */
  glides: 2.6,
  backwards: 5.2,
  sees: 6.95,
  warns: 7.1,
  /** Voltkit turns round to where it is going, by way of us. */
  turns: 8.6,
  turned: 8.8,
  looksBack: 9.05,
  /** A toe goes in under the root; a moment later the rest flies over it. */
  trip: 9.4,
  flies: 9.62,
  /** Down on its seat; and then it misses something. */
  ow: 10.6,
  asksWhere: 12,
  /** How fast the two of them go, looking at each other. */
  speed: 160,
  seconds: 13.6,
} as const;
const along = (x: number, zoom: number) => ({ x, y: LOOK, zoom });
/** The camera beside the two of them, when Voltkit turns round; and there it
 *  stays. */
export const AT_TURN = ROOT_X - 158;
const STAYS = { at: ROAD.flies + 0.45, x: ROOT_X - 36 } as const;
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
  cuts: [ROAD.glides, ROAD.backwards],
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
    {
      id: "ow",
      who: "voltkit",
      text: "Ow!",
      at: ROAD.ow,
      until: 11.9,
    },
    {
      id: "wheres-box",
      who: "voltkit",
      text: "Where’s the box?!",
      at: ROAD.asksWhere,
      until: 13.57,
      said: "shouted",
    },
  ],
  screams: [
    {
      id: "yelp-trip",
      who: "voltkit",
      text: "",
      at: ROAD.trip + 0.04,
      until: ROAD.trip + 0.6,
    },
  ],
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
      along(AT_TURN - ROAD.speed * (ROAD.turns - ROAD.backwards), 2.14),
    ),
    run(ROAD.backwards, ROAD.turns, along(AT_TURN, 2.14)),
    { ...run(ROAD.turns, STAYS.at, along(STAYS.x, 2.12)), stops: true },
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
      every: 0.3,
      loud: 0.7,
    },
    { kind: "zoom", at: ROAD.whoosh - 0.25 },
    { kind: "pratfall", at: ROAD.trip },
    // Its height is the whistle's pitch, over the cut and down to the ground.
    {
      kind: "whistle-thrown",
      at: ROAD.trip,
      for: ROAD.seconds - ROAD.trip,
    },
  ],
  outdoors: [{ from: 0, to: ROAD.seconds }],
  music: [{ from: 0, to: ROAD.trip, piece: "off-we-go", stops: true }],
};
