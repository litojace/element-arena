/** Episode 1, the road: one very slow step, and one very fast delivery. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import type { TurnRound } from "../../engine/turn-round";
import { CAUGHT_X, LOOK, ROOT_X } from "./the-road";

export const ROAD = {
  /** Mossloth's step, and what goes by its nose. */
  lifts: 0.5,
  steps: 1.75,
  whoosh: 1.75,
  /** Cuts: along with Voltkit, along with both. */
  glides: 2.6,
  backwards: 5.2,
  sees: 7.45,
  warns: 7.6,
  /** Voltkit looks where he is going (`TURNS.on`), well before the root and
   *  laughing: from here on he goes faster. */
  turns: 8.55,
  /** A toe goes in under the root, at full speed (the-trip.ts); a moment later
   *  the rest flies over it. */
  trip: 9.4,
  flies: 9.56,
  /** The box is gone up out of sight, and on its way back over Pyranda, who
   *  turns round after it (the-flight.ts). */
  over: 10.3,
  /** Down on its seat; and then it misses something. */
  ow: 10.6,
  asksWhere: 12,
  /** From here on both look for the box. */
  seeks: 11.4,
  /** How fast the two of them go, looking at each other. */
  speed: 160,
  /** And Voltkit by the time he meets the root: the way ahead looks clear. */
  faster: 240,
  seconds: 13.6,
} as const;
/** He goes round in space, by way of us (engine/turn-round.ts): back to Pyranda,
 *  over the cut to the two of them; and on to where he is going. Each has its
 *  middle as his left foot comes down that way, so he opens up over it and the
 *  other one goes round past us. */
export const TURNS = {
  back: { from: 5.1, to: 5.6, toward: -1 },
  on: { from: ROAD.turns - 0.5, to: ROAD.turns, toward: 1 },
} as const satisfies Record<string, TurnRound>;
/** His head throws the box so long after the toe is caught. */
export const TOSSED = ROAD.trip + 0.1;
/** How far Voltkit leans the way it goes, in radians. */
export const RUNS_LEANING = 0.13;
const along = (x: number, zoom: number) => ({ x, y: LOOK, zoom });
/** The camera runs beside the two of them, Voltkit so far ahead of it. */
const AHEAD = 58;
/** So much farther he comes by going faster after his turn. */
export const GAINS =
  ((ROAD.faster - ROAD.speed) * (ROAD.trip - ROAD.turns)) / 2;
const cameraThen = (t: number) =>
  CAUGHT_X - GAINS - AHEAD - ROAD.speed * (ROAD.trip - t);
export const AT_TURN = cameraThen(ROAD.turns);
/** It slows down from here on, from that speed. */
const SLOWS = ROAD.trip + 0.2;
const STAYS_X = ROOT_X - 36;
const STAYS = {
  at: SLOWS + (2 * (STAYS_X - cameraThen(SLOWS))) / ROAD.speed,
  x: STAYS_X,
} as const;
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
      until: ROAD.trip - 0.1,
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
      // (Not before the toe: he doesn't see it coming.)
      { from: ROAD.trip + 1 / 30, mood: "surprised", sudden: true },
      // After the box, once he has turned over; until it hurts.
      {
        from: ROAD.flies + 0.37,
        mood: "surprised",
        gaze: "up-left",
        sudden: true,
      },
      { from: ROAD.ow, mood: "surprised" },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      // (Its brow up in the middle: he wants him to look round, now.)
      { from: ROAD.sees, mood: "worried", sudden: true },
      // Up after the box; and round to it as it goes back over him, as long as
      // it can be up there.
      {
        from: ROAD.trip + 0.27,
        mood: "surprised",
        gaze: "up-right",
        sudden: true,
      },
      {
        from: ROAD.over,
        mood: "surprised",
        gaze: "up-left",
        sudden: true,
      },
      { from: ROAD.seeks, mood: "surprised" },
    ],
    // One step takes all it has.
    mossloth: [
      { from: 0, mood: "determined" },
      // Its foot is down: that was a good step.
      { from: 1.4, mood: "normal" },
    ],
  },
  camera: [
    cut(0, along(1362, 2.75)),
    { at: 0, until: ROAD.glides, view: along(1366, 2.85) },
    // (Further along: Mossloth is past the edge of it.)
    cut(ROAD.glides, along(1650, 2.62)),
    run(ROAD.glides, ROAD.backwards, along(2140, 2.62)),
    cut(ROAD.backwards, along(cameraThen(ROAD.backwards), 2.14)),
    run(ROAD.backwards, SLOWS, along(cameraThen(SLOWS), 2.14)),
    { ...run(SLOWS, STAYS.at, along(STAYS.x, 2.12)), stops: true },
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
      lands: [
        0.07, 0.33, 0.37, 0.67, 0.8, 0.97, 1.27, 1.57, 1.73, 1.9, 2.17, 2.2,
        2.5, 2.6, 2.9, 2.97, 3.13, 3.37, 3.43, 3.53, 3.73, 3.87, 4.03, 4.13,
        4.27, 4.47, 4.67,
      ],
      loud: 0.7,
    },
    { kind: "zoom", at: ROAD.whoosh - 0.25 },
    { kind: "pratfall", at: ROAD.trip },
    { kind: "rush-up", at: TOSSED },
    // Its height is the whistle's pitch, over the cut and down to the ground.
    {
      kind: "whistle-thrown",
      at: ROAD.trip,
      for: ROAD.seconds - ROAD.trip,
    },
  ],
  outdoors: [{ from: 0, to: ROAD.seconds }],
  music: [{ from: 0, to: ROAD.trip, piece: "everyday-off", stops: true }],
};
