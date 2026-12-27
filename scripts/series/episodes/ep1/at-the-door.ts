/** Episode 1, the door: it opens by itself, and there is only a box. */
import type { SceneScript } from "../../engine/scene";

export const AT_DOOR = {
  turns: [0.7, 2.5],
  /** Cuts: to the whole door, to the box, back to it with all three, in on
   *  Voltkit and the tag as it is read out, and back to the three. */
  wide: 3.1,
  opens: [3.7, 6.3],
  /** The knob springs back as the door swings. */
  lets: [4.7, 5.05],
  toBox: 7.5,
  lightning: 8,
  together: 10.6,
  toTag: 15.3,
  back: 19.45,
  seconds: 23.9,
} as const;

/** All three round the box, whole. */
const TOGETHER = { x: 639, y: 468, zoom: 2.66 };

export const AT_THE_DOOR: SceneScript = {
  name: "ep1-at-the-door",
  seconds: AT_DOOR.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [
    AT_DOOR.wide,
    AT_DOOR.toBox,
    AT_DOOR.together,
    AT_DOOR.toTag,
    AT_DOOR.back,
  ],
  lines: [
    {
      id: "customer",
      who: "voltkit",
      text: "A customer! A real one!",
      at: 10.95,
      until: 13.05,
    },
    {
      id: "says",
      who: "pyranda",
      text: "It says do not open.",
      at: 13.3,
      until: 15.2,
    },
    {
      id: "last-door",
      who: "voltkit",
      text: "It says\n“to the last door.”\nWhat’s the ten?",
      at: 15.5,
      until: 19.42,
    },
    {
      id: "it-knocked",
      who: "mossloth",
      text: "…It knocked.",
      at: 20.1,
      until: 21.65,
    },
    {
      id: "nobody",
      who: "voltkit",
      text: "Nobody asked, buddy.",
      at: 21.8,
      until: 23.65,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "happy" },
      { from: 13.2, mood: "listening" },
      // Very pleased with itself.
      { from: 21.55, mood: "gentle", gaze: "left" },
    ],
    pyranda: [
      { from: 0, mood: "listening" },
      { from: 12.95, mood: "worried" },
      { from: 20.95, mood: "surprised" },
      { from: 22.3, mood: "worried" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { x: 664, y: 446, zoom: 6.6 } },
    { at: 0, until: 3, view: { x: 668, y: 446, zoom: 7.6 } },
    {
      at: AT_DOOR.wide,
      until: AT_DOOR.wide,
      view: { x: 606, y: 452, zoom: 2.75 },
    },
    { at: AT_DOOR.wide, until: 7.4, view: { x: 597, y: 462, zoom: 2.9 } },
    {
      at: AT_DOOR.toBox,
      until: AT_DOOR.toBox,
      view: { x: 624, y: 524, zoom: 5.7 },
    },
    { at: AT_DOOR.toBox, until: 10.5, view: { x: 624, y: 528, zoom: 6.2 } },
    {
      at: AT_DOOR.together,
      until: AT_DOOR.together,
      view: { x: 639, y: 464, zoom: 2.56 },
    },
    { at: 11, until: 15.2, view: TOGETHER },
    {
      at: AT_DOOR.toTag,
      until: AT_DOOR.toTag,
      view: { x: 630, y: 459, zoom: 4.9 },
    },
    { at: AT_DOOR.toTag, until: 19.4, view: { x: 630, y: 461, zoom: 5.15 } },
    { at: AT_DOOR.back, until: AT_DOOR.back, view: TOGETHER },
  ],
  soundWords: [
    {
      text: "creeeak",
      from: 4,
      to: 6.1,
      y: 470,
      sound: { x: 560, size: 100, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: 3.7, loud: 0.9 },
    { kind: "rain", at: 3.7, for: AT_DOOR.seconds - 3.7, loud: 1.25 },
    { kind: "knob", at: AT_DOOR.turns[0] },
    { kind: "door-creak", at: AT_DOOR.opens[0] },
    { kind: "wind", at: 4.6, for: 6 },
    { kind: "thunder", at: AT_DOOR.lightning + 0.35, loud: 0.9 },
    { kind: "jump", at: 10.62, loud: 0.8 },
  ],
  music: [{ from: 10.75, to: AT_DOOR.seconds, piece: "a-customer" }],
};
