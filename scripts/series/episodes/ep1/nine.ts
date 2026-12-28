/** Episode 1, the morning: a number, and six clean paws. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { CAMP } from "./the-road";

export const NINE = {
  /** Voltkit opens an eye, and rubs it. */
  wakes: 4.05,
  rubs: 4.3,
  answers: 5.15,
  /** Cut: the box alone. */
  toBox: 6.8,
  /** Cut: all three awake; then whose paws are looked at from when. */
  all: 8.7,
  own: 8.9,
  pyrandas: 9.75,
  mossloths: 10.7,
  /** They look at each other; the tail sinks. */
  sinks: 11.9,
  /** Cut in on Pyranda and the number. */
  toPyranda: 12.2,
  whispers: 12.4,
  seconds: 14.7,
} as const;

/** Voltkit, over on its side in its sleep: its middle, and the ground it
 *  lies on; how high that middle is, as a share of its height; how it is
 *  turned, its head to the left; and the corner of its mouth. */
export const TOPPLED = {
  x: 1540,
  y: 730,
  lies: 0.34,
  turn: -1.32,
  drools: { x: 1512, y: 672 },
} as const;
/** The two of them whole, one over the other. */
const OVER_IT = { x: TOPPLED.x + 42, y: 512, zoom: 3.3 } as const;
/** The box and its number, and nobody's half a face. */
const BOX_ONLY = { x: CAMP.box.x, y: CAMP.box.y - 7, zoom: 8.4 } as const;
/** Pyranda and the box, whole. */
const NEAR_PYRANDA = { x: 1645, y: 640, zoom: 4.3 } as const;
/** The three of them, the morning after: where the last scene begins too. */
export const ALL_THREE = { x: 1513, y: 566, zoom: 2.32 } as const;

export const NINE_IT_IS: SceneScript = {
  name: "ep1-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [NINE.toBox, NINE.all, NINE.toPyranda],
  lines: [
    {
      id: "volt-number",
      who: "pyranda",
      text: "Volt… did you change the number?",
      at: 0.95,
      until: 4.15,
      said: "whispered",
    },
    {
      id: "what-number-sleepy",
      who: "voltkit",
      text: "What number?",
      at: NINE.answers,
      until: 6.75,
    },
    {
      id: "counting",
      who: "pyranda",
      text: "It’s counting down.",
      at: NINE.whispers,
      until: 14.45,
      said: "whispered",
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: NINE.wakes, mood: "gentle" },
      { from: NINE.all, mood: "surprised" },
      { from: NINE.sinks, mood: "worried" },
    ],
    pyranda: [
      { from: 0, mood: "surprised" },
      { from: NINE.sinks, mood: "worried" },
    ],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  camera: [
    { at: 0, until: 0, view: OVER_IT },
    { at: 0, until: NINE.toBox, view: { ...OVER_IT, zoom: 3.4 } },
    cut(NINE.toBox, { ...BOX_ONLY, zoom: 8.2 }),
    { at: NINE.toBox, until: NINE.all, view: BOX_ONLY },
    cut(NINE.all, ALL_THREE),
    cut(NINE.toPyranda, NEAR_PYRANDA),
    {
      at: NINE.toPyranda,
      until: NINE.seconds,
      view: { ...NEAR_PYRANDA, zoom: 4.45 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: NINE.seconds },
    { kind: "sleep-breath", at: 0, for: 3.6, loud: 0.8 },
  ],
  outdoors: [{ from: 0, to: NINE.seconds }],
  music: [],
};
