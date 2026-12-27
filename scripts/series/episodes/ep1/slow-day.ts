/** Episode 1, the house on a slow night: who they are, then the knock. */
import type { SceneScript } from "../../engine/scene";

export const SLOW = { musicOut: 13.25, knock: 14.3, seconds: 16.8 } as const;

export const SLOW_DAY: SceneScript = {
  name: "ep1-slow-day",
  seconds: SLOW.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [
    {
      id: "day-thirty",
      who: "voltkit",
      text: "Day thirty. Packages delivered: zero.",
      at: 0.9,
      until: 4.7,
      captionY: 400,
    },
    {
      id: "sandwich",
      who: "pyranda",
      text: "We delivered a sandwich.",
      at: 5.1,
      until: 7.6,
      captionY: 400,
    },
    {
      id: "ate-it",
      who: "voltkit",
      text: "You ate the sandwich.",
      at: 7.8,
      until: 10,
      captionY: 400,
    },
    {
      id: "cold",
      who: "pyranda",
      text: "…It was getting cold.",
      at: 10.7,
      until: 13.1,
      captionY: 400,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // Reports like a captain; then hears what it has said.
      { from: 0, mood: "determined" },
      { from: 3.75, mood: "sad" },
      { from: 5.55, mood: "listening" },
      { from: 7.3, mood: "determined" },
      { from: 10.3, mood: "listening" },
      { from: SLOW.knock + 0.06, mood: "surprised" },
    ],
    pyranda: [
      { from: 0, mood: "listening" },
      { from: 4.95, mood: "gentle" },
      { from: 9.2, mood: "ashamed" },
      { from: 13.35, mood: "listening" },
      { from: SLOW.knock + 0.1, mood: "surprised" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { x: 610, y: 396, zoom: 2.56 } },
    { at: 0, until: 13, view: { x: 608, y: 408, zoom: 2.66 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: SLOW.knock,
      to: SLOW.knock + 1.3,
      y: 520,
      sound: { x: 650, size: 150, tilt: 0.07 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: SLOW.seconds },
    { kind: "sign-creak", at: 0.25 },
    { kind: "sign-creak", at: 6.3, loud: 0.6 },
    { kind: "thunder", at: 3, loud: 0.45 },
    { kind: "door-knock", at: SLOW.knock, loud: 1.2 },
  ],
  music: [{ from: 0.1, to: SLOW.musicOut, piece: "slow-night" }],
};
