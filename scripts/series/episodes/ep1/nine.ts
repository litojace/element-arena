/** Episode 1, the morning: a number, and six clean paws. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { BOX_ALONE } from "./the-road";

export const NINE = {
  /** Before its own first second: the box as the night left it, and what is
   *  on it now. */
  opens: -0.8,
  /** Voltkit opens its eyes, and its head comes up. */
  wakes: 4.05,
  answers: 5.15,
  /** Pyranda looks at the number; across at Voltkit, from when to when; and at
   *  the number again each time. */
  glances: [
    [0.8, 2.2],
    [3, 5.55],
  ],
  /** Cut: the box alone. */
  toBox: 6.8,
  /** Cut: all three awake; then whose paws are looked at from when. */
  all: 7.9,
  /** Voltkit, from the side as he was, turns round to us behind a blink and
   *  edges away from that box: from when until when. */
  turns: 8.06,
  edges: [8, 8.4],
  own: 8.1,
  /** Pyranda's paw dips, throws its nut into the bag, and goes down; the nut
   *  flies, lands and sinks in; and Pyranda sits down. */
  dips: [8, 8.18],
  throws: [8.18, 8.3],
  flies: [8.3, 8.7],
  eyesFollow: 8.46,
  settles: [8.7, 9],
  lowers: [8.52, 8.86],
  sits: [8.8, 9.18],
  /** The first has said so, and its eyes go to the second; then that one's
   *  paws are up; and both look at the third. */
  toSecond: 9.1,
  /** Until the second speaks, the first keeps its eyes wide and still: that
   *  one's sidelong look at the third is all that moves. */
  turnsToSecond: 9.5,
  pyrandas: 9.35,
  toThird: 10.85,
  mossloths: 11.3,
  /** Cut: all three, and nobody says a word. */
  silence: 13.2,
  /** Each shakes its head: from when, how many times, and for how long. */
  shakes: {
    voltkit: { at: 8.1, times: 2, takes: 0.5 },
    pyranda: { at: 10.62, times: 3, takes: 0.5 },
    mossloth: { at: 13.25, times: 1, takes: 0.8 },
  },
  /** They look at each other; Pyranda's tail goes down, all the way while it
   *  is seen: from when until when. */
  sinks: 13.5,
  tailSinks: [13.3, 13.95],
  /** From here on the picture comes slowly nearer, all three whole in it. */
  nears: 14.1,
  whispers: 14.5,
  /** While it says so its eyes are on the number; then they come up. */
  reads: [14.1, 15.8],
  seconds: 16.8,
} as const;

/** The two of them whole, side by side; Mossloth is out of the picture. */
const OVER_IT = { x: 1667, y: 683, zoom: 2.7 } as const;
/** Over whose head each of the three answers stands, in the frame. */
const SAYS_X = { voltkit: 505, pyranda: 750, mossloth: 540 } as const;
/** The three of them, the morning after; as near as they can be and all stay
 *  whole, where the last scene goes on from; and the one that answers last,
 *  alone, Voltkit past that picture's edge. */
const ALL_THREE = { x: 1528, y: 656, zoom: 1.78 } as const;
export const NEARER = { x: 1527, y: 664, zoom: 1.9 } as const;
const THIRD_PAIR = { x: 1318, y: 633, zoom: 5 } as const;

export const NINE_IT_IS: SceneScript = {
  name: "ep1-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [0, NINE.toBox, NINE.all, NINE.mossloths, NINE.silence],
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
      lifted: -3,
    },
    {
      id: "not-me-voltkit",
      who: "voltkit",
      text: "Not me!",
      at: 8.2,
      until: 9.1,
      captionX: SAYS_X.voltkit,
    },
    {
      id: "not-me-pyranda",
      who: "pyranda",
      text: "Not me!",
      at: 9.5,
      until: NINE.mossloths - 0.15,
      captionX: SAYS_X.pyranda,
    },
    {
      id: "not-me-mossloth",
      who: "mossloth",
      text: "…Not me.",
      at: 11.7,
      until: NINE.silence,
      captionX: SAYS_X.mossloth,
    },
    {
      id: "counting",
      who: "pyranda",
      text: "It’s counting down.",
      at: NINE.whispers,
      until: 16.55,
      lifted: 2,
      said: "whispered",
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: NINE.wakes, mood: "gentle" },
      { from: NINE.turns, mood: "surprised" },
      { from: NINE.turnsToSecond, mood: "surprised", gaze: "right" },
      { from: NINE.toThird, mood: "surprised", gaze: "left" },
      // (Nobody blinks while they look at each other.)
      { from: 14.2, mood: "worried" },
    ],
    // At the number; at who might have done it; at it, and at them again.
    pyranda: [
      { from: 0, mood: "surprised", gaze: "down" },
      ...NINE.glances.flatMap(([across, down]) => [
        { from: across, mood: "surprised", gaze: "left" } as const,
        { from: down, mood: "surprised", gaze: "down" } as const,
      ]),
      { from: NINE.toBox, mood: "surprised", gaze: "down" },
      // After the nut: on its paw, and down into the bag.
      {
        ...{ from: NINE.dips[0], mood: "surprised", gaze: "down-left" },
        sudden: true,
      },
      {
        ...{ from: NINE.eyesFollow, mood: "surprised", gaze: "down" },
        sudden: true,
      },
      { from: NINE.sits[0], mood: "surprised" },
      {
        from: NINE.toSecond + 0.1,
        mood: "surprised",
        gaze: "left",
        sudden: true,
      },
      // (No blink: Voltkit's eyes turn in the same moment.)
      { from: NINE.pyrandas + 0.1, mood: "surprised", sudden: true },
      { from: NINE.toThird + 0.2, mood: "surprised", gaze: "left" },
      { from: NINE.reads[0], mood: "worried", gaze: "down-left" },
      { from: NINE.reads[1], mood: "worried" },
    ],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  camera: [
    cut(NINE.opens, BOX_ALONE),
    cut(0, OVER_IT),
    { at: 0, until: NINE.toBox, view: { ...OVER_IT, zoom: 2.75 } },
    cut(NINE.toBox, BOX_ALONE),
    { at: NINE.toBox, until: NINE.all, view: { ...BOX_ALONE, zoom: 7.6 } },
    cut(NINE.all, ALL_THREE),
    cut(NINE.mossloths, THIRD_PAIR),
    cut(NINE.silence, ALL_THREE),
    {
      at: NINE.nears,
      until: NINE.seconds,
      // Slowly in, at one speed: this is where the film turns.
      view: NEARER,
      steady: true,
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "lone-bird", at: NINE.opens, for: NINE.seconds - NINE.opens },
    { kind: "sleep-breath", at: NINE.opens, for: 4.4, loud: 0.3 },
    { kind: "startled", at: NINE.wakes + 0.02 },
    // Each head shakes in its own way; the slowest comes last. The first is
    // over as its owner opens its mouth, 0.1 s after the shake begins.
    { kind: "shake-quick", at: NINE.shakes.voltkit.at - 0.13 },
    { kind: "shake-rattle", at: NINE.shakes.pyranda.at },
    { kind: "shake-creak", at: NINE.shakes.mossloth.at, loud: 0.6 },
    { kind: "nut-lands", at: NINE.flies[1], loud: 0.5 },
    // Pyranda's hop back, as it lands (nine-stage.ts, `HOPS`).
    {
      ...{ kind: "steps", at: NINE.wakes + 0.4, loud: 0.6 },
      lands: [0],
    },
  ],
  outdoors: [{ from: NINE.opens, to: NINE.seconds }],
  // From under the end of the last line, and on through the next scene.
  music: [{ from: 15.4, to: NINE.seconds, piece: "suspense", stops: true }],
};
