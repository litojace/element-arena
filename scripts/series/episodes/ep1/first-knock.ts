/**
 * Episode 1, "the box knocks in the house" (the script's 0:45): the voice
 * test. Everything the picture and the sound must agree on is a number here.
 */
import type { CharacterId } from "@arena/shared";
import type { SceneScript } from "../../engine/scene";
import type { Line, Syllable } from "../../engine/speech";

/** The moments the scene turns on, in seconds. */
export const BEATS = {
  /** The last of the tune is gone: only rain from here. */
  musicOut: 1.9,
  knock: 11,
  lampOut: 11.22,
  scream: 12,
  /** Both have jumped by now, in the dark. */
  hidden: 13.15,
  ember: 14.3,
  toCeiling: 16,
  toTable: 20.3,
  raps: [22, 22.36],
  answers: [23.7, 24.06],
  polite: 25.6,
  tune: 28.1,
} as const;

const say = (
  onset: Syllable["onset"],
  vowel: Syllable["vowel"],
  time: number,
  pitch: Syllable["pitch"],
  rest = 0,
  loud = 1,
  ends?: Syllable["ends"],
): Syllable => ({ onset, vowel, for: time, pitch, rest, loud, ends });

const LINES: readonly Line<CharacterId>[] = [
  {
    id: "again",
    who: "pyranda",
    text: "What did it say again?",
    at: 2.4,
    until: 5.7,
    // Small and careful: a stop after "what", up at the end.
    syllables: [
      say("glide", "uh", 0.24, [0, 1.5], 0.17, 0.9, "stop"),
      say("voiced", "ih", 0.15, [0.5, 0], 0.03, 0.8),
      say("none", "ih", 0.13, [0, 0.4], 0.07, 0.75, "stop"),
      say("hiss", "ay", 0.3, [2.4, 1.2], 0.07),
      say("none", "uh", 0.13, [0.6, 1.4], 0.02, 0.8),
      say("voiced", "eh", 0.38, [2.2, 6.4], 0.1, 0.95, "nasal"),
    ],
  },
  {
    id: "knocked",
    who: "mossloth",
    text: "…It. Knocked.",
    at: 6.7,
    until: 10,
    syllables: [
      say("none", "ih", 0.42, [0.6, -0.6], 0.72, 0.9, "stop"),
      say("nasal", "ah", 0.95, [0.4, -3.4], 0.1, 1, "stop"),
    ],
  },
  {
    id: "boxes",
    who: "voltkit",
    text: "Boxes don’t knock!",
    at: 17.1,
    until: 20.2,
    // Under them, clear of a face that hangs upside down.
    captionY: 1096,
    // Quick and high, and too loud.
    syllables: [
      say("stop", "ah", 0.17, [0, 2], 0.05, 1, "hiss"),
      say("hiss", "ih", 0.13, [2, 1], 0.06, 0.9, "hiss"),
      say("voiced", "oh", 0.22, [4.6, 3.6], 0.05, 1.1),
      say("nasal", "ah", 0.4, [6.4, 1.6], 0.08, 1.15, "stop"),
    ],
  },
  {
    id: "polite",
    who: "mossloth",
    text: "…Polite.",
    at: 25.6,
    until: 28.6,
    syllables: [
      say("stop", "uh", 0.3, [-1, -0.4], 0.1, 0.9),
      say("nasal", "ow", 1.0, [1.2, -3.2], 0.1, 1, "stop"),
    ],
  },
];

/** The scream each lets out: a voice with no words. */
export const SCREAMS: readonly Line<CharacterId>[] = [
  {
    id: "scream-voltkit",
    who: "voltkit",
    text: "",
    at: BEATS.scream,
    until: BEATS.scream + 1.2,
    loud: 1.6,
    syllables: [say("none", "ah", 1.05, [3, 11], 0, 1.05)],
  },
  {
    id: "scream-pyranda",
    who: "pyranda",
    text: "",
    at: BEATS.scream + 0.14,
    until: BEATS.scream + 1.2,
    loud: 1.6,
    syllables: [say("none", "ee", 0.95, [7, 10], 0, 0.9)],
  },
];

const WIDE = { x: 598, y: 468, zoom: 2.85 };
const [rap1, rap2] = BEATS.raps;
const [answer1, answer2] = BEATS.answers;

export const FIRST_KNOCK: SceneScript = {
  name: "ep1-first-knock",
  seconds: 30,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: LINES,
  camera: [
    { at: 0, until: 0, view: WIDE },
    // One slow turn in on the box, all the way to the knock.
    { at: 0.3, until: 10.9, view: { x: 599, y: 486, zoom: 3.12 } },
    // In the dark, slowly back out: the window is all there is to see of it.
    { at: 12.9, until: 14.4, view: { x: 600, y: 512, zoom: 3.04 } },
    { at: 14.4, until: 16, view: { x: 600, y: 512, zoom: 3.1 } },
    {
      at: BEATS.toCeiling,
      until: BEATS.toCeiling + 1.1,
      // Close, with the rafter as the top of the picture: no ceiling shows.
      view: { x: 712, y: 216, zoom: 4.2 },
    },
    {
      at: BEATS.toTable,
      until: BEATS.toTable + 1.3,
      view: { x: 600, y: 512, zoom: 3.1 },
    },
    { at: 22.4, until: 27, view: { x: 599, y: 510, zoom: 3.22 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: BEATS.knock,
      to: BEATS.scream - 0.1,
      y: 430,
      sound: { x: 540, size: 168, tilt: -0.07 },
    },
    {
      text: "AAAAH!",
      from: BEATS.scream,
      to: BEATS.scream + 1.3,
      y: 1215,
      sound: { x: 540, size: 128, tilt: -0.05 },
    },
    {
      text: "knock",
      from: rap1,
      to: rap1 + 1.1,
      y: 650,
      sound: { x: 330, size: 84, tilt: -0.12 },
    },
    {
      text: "knock",
      from: rap2,
      to: rap2 + 1.1,
      y: 520,
      sound: { x: 500, size: 84, tilt: 0.08 },
    },
    {
      text: "knock",
      from: answer1,
      to: answer1 + 1.2,
      y: 790,
      sound: { x: 455, size: 84, tilt: 0.06 },
    },
    {
      text: "knock",
      from: answer2,
      to: answer2 + 1.2,
      y: 660,
      sound: { x: 630, size: 84, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: 30 },
    { kind: "box-knock", at: BEATS.knock, loud: 1.25 },
    { kind: "lamp-out", at: BEATS.lampOut },
    { kind: "jump", at: BEATS.scream + 0.1 },
    { kind: "tail-wrap", at: BEATS.scream + 0.75 },
    { kind: "ceiling-grab", at: BEATS.hidden - 0.2 },
    { kind: "ember", at: BEATS.ember },
    { kind: "static", at: 16.3, for: 4 },
    { kind: "lid-rap", at: rap1 },
    { kind: "lid-rap", at: rap2, loud: 0.9 },
    { kind: "box-knock", at: answer1, loud: 0.8 },
    { kind: "box-knock", at: answer2, loud: 0.72 },
  ],
  music: [
    { from: 0, to: BEATS.musicOut, piece: "tune-ends" },
    { from: BEATS.tune, to: 30, piece: "tune-button" },
  ],
};
