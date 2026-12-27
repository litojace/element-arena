/** Episode 1, the door: it opens by itself, and there is only a box. */
import type { SceneScript } from "../../engine/scene";

export const AT_DOOR = {
  turns: [0.7, 2.5],
  /** Cuts: to the whole door, to the box, and back to it with all three. */
  wide: 3.1,
  opens: [3.7, 6.3],
  toBox: 7.5,
  lightning: 8,
  together: 10.6,
  seconds: 26,
} as const;

export const AT_THE_DOOR: SceneScript = {
  name: "ep1-at-the-door",
  seconds: AT_DOOR.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [AT_DOOR.wide, AT_DOOR.toBox, AT_DOOR.together],
  lines: [
    {
      id: "customer",
      who: "voltkit",
      text: "A customer! A real one!",
      at: 10.95,
      until: 13.4,
    },
    {
      id: "says",
      who: "pyranda",
      text: "It says do not open.",
      at: 13.9,
      until: 16.1,
    },
    {
      id: "last-door",
      who: "voltkit",
      text: "It says\n“to the last door.”\nWhat’s the ten?",
      at: 16.3,
      until: 20.6,
    },
    {
      id: "it-knocked",
      who: "mossloth",
      text: "…It knocked.",
      at: 21.2,
      until: 23.1,
    },
    {
      id: "nobody",
      who: "voltkit",
      text: "Nobody asked, buddy.",
      at: 23.4,
      until: 25.6,
    },
  ],
  screams: [],
  camera: [
    { at: 0, until: 0, view: { x: 664, y: 446, zoom: 6.6 } },
    { at: 0, until: 3, view: { x: 668, y: 446, zoom: 7.6 } },
    {
      at: AT_DOOR.wide,
      until: AT_DOOR.wide,
      view: { x: 606, y: 452, zoom: 2.75 },
    },
    { at: AT_DOOR.wide, until: 7.4, view: { x: 606, y: 462, zoom: 2.95 } },
    {
      at: AT_DOOR.toBox,
      until: AT_DOOR.toBox,
      view: { x: 624, y: 524, zoom: 5.7 },
    },
    { at: AT_DOOR.toBox, until: 10.5, view: { x: 624, y: 528, zoom: 6.2 } },
    {
      at: AT_DOOR.together,
      until: AT_DOOR.together,
      view: { x: 624, y: 470, zoom: 2.72 },
    },
    { at: 11, until: 25, view: { x: 624, y: 476, zoom: 2.86 } },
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
  music: [{ from: 10.75, to: 25.4, piece: "a-customer" }],
};
