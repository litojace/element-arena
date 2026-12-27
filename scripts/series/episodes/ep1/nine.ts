/** Episode 1, the morning: a number, and six clean paws. */
import type { SceneScript } from "../../engine/scene";
import { CAMP } from "./the-road";

export const NINE = {
  /** Voltkit opens an eye, and rubs it. */
  wakes: 4.05,
  rubs: 4.3,
  answers: 5.15,
  toBox: 6.75,
  /** Cut: all three awake; then whose paws are looked at from when. */
  all: 8.7,
  own: 8.9,
  pyrandas: 9.75,
  mossloths: 10.7,
  /** They look at each other; the tail sinks. */
  sinks: 11.9,
  whispers: 12.4,
  seconds: 14.7,
} as const;

/** Nose to nose, both of them whole; the box stays out of the picture. */
const NOSES = {
  x: (CAMP.voltkit.x + CAMP.pyranda.x) / 2 + 18,
  y: 480,
  zoom: 3.56,
} as const;
/** The box and its number, and nobody's half a face. */
const BOX_ONLY = { x: CAMP.box.x, y: CAMP.box.y + 8, zoom: 7 } as const;
/** The three of them, the morning after: where the last scene begins too. */
export const ALL_THREE = { x: 1528, y: 640, zoom: 2.2 } as const;

export const NINE_IT_IS: SceneScript = {
  name: "ep1-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [NINE.all],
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
    { at: 0, until: 0, view: NOSES },
    { at: 0, until: NINE.toBox, view: { ...NOSES, zoom: 3.62 } },
    // Down in one quick sweep.
    { at: NINE.toBox, until: NINE.toBox + 0.4, view: BOX_ONLY },
    { at: NINE.all, until: NINE.all, view: ALL_THREE },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: NINE.seconds },
    { kind: "sleep-breath", at: 0, for: 3.6, loud: 0.8 },
  ],
  outdoors: [{ from: 0, to: NINE.seconds }],
  music: [],
};
