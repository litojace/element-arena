/** Episode 1, the door: something knocks, the wind does the rest, and there
 *  is only a box. */
import type { SceneScript } from "../../engine/scene";

export const AT_DOOR = {
  /** The one knock: the whole door shakes. The film then shows the three of
   *  them, and comes back at `toLatch`. */
  knock: 0.2,
  toLatch: 1.25,
  /** The wind shakes it, twice; the second time the old latch jumps out. */
  gusts: [
    [1.4, 2],
    [2.25, 3.05],
  ],
  slips: 2.85,
  /** Cuts: to the whole door, back to it with all three, in on the tag, to
   *  Voltkit and Mossloth, to the ten, to the wet step, and to all three. */
  wide: 3.4,
  opens: [3.55, 5.55],
  /** The picture goes down to the box, and stays with it. */
  down: [5.35, 6.35],
  lightning: 6.55,
  together: 7.9,
  toTag: 13.05,
  toVoltkit: 14,
  toTen: 17.7,
  toStep: 21.2,
  toMossloth: 22.2,
  toLift: 24.25,
  seconds: 27,
} as const;

/** All three round the box, whole. */
const TOGETHER = { x: 634, y: 478, zoom: 2.66 };
const cut = (at: number, view: { x: number; y: number; zoom: number }) => ({
  at,
  until: at,
  view,
});

export const AT_THE_DOOR: SceneScript = {
  name: "ep1-at-the-door",
  seconds: AT_DOOR.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [
    AT_DOOR.toLatch,
    AT_DOOR.wide,
    AT_DOOR.together,
    AT_DOOR.toTag,
    AT_DOOR.toVoltkit,
    AT_DOOR.toTen,
    AT_DOOR.toStep,
    AT_DOOR.toMossloth,
    AT_DOOR.toLift,
  ],
  lines: [
    {
      id: "customer",
      who: "voltkit",
      text: "A customer! A real one!",
      at: 8.2,
      until: 10.35,
      said: "shouted",
    },
    {
      id: "says",
      who: "pyranda",
      text: "It says… do not open.",
      at: 10.5,
      until: 13,
    },
    {
      id: "easy",
      who: "voltkit",
      text: "“The last door.” End of the road. Easy!",
      at: 14.05,
      until: 17.65,
    },
    {
      id: "ten-for",
      who: "pyranda",
      text: "Wait… what’s the ten for?",
      at: 18.05,
      until: 21.1,
    },
    {
      id: "it-knocked",
      who: "mossloth",
      text: "…It knocked.",
      at: 22.65,
      until: 24.2,
    },
    {
      id: "cool",
      who: "voltkit",
      text: "Cool, cool. Grab a corner.",
      at: 24.35,
      until: 26.95,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // Eyes like stars; then very sure of itself.
      { from: 0, mood: "normal" },
      { from: AT_DOOR.toVoltkit, mood: "determined", gaze: "down" },
      { from: 14.55, mood: "normal" },
      { from: 16.7, mood: "happy" },
      { from: AT_DOOR.toLift, mood: "happy" },
    ],
    pyranda: [
      { from: 0, mood: "surprised" },
      { from: 10.2, mood: "worried" },
    ],
  },
  camera: [
    cut(0, { x: 606, y: 452, zoom: 3 }),
    cut(AT_DOOR.toLatch, { x: 684, y: 436, zoom: 7 }),
    {
      at: AT_DOOR.toLatch,
      until: AT_DOOR.wide - 0.1,
      view: { x: 688, y: 434, zoom: 7.7 },
    },
    cut(AT_DOOR.wide, { x: 600, y: 430, zoom: 2.75 }),
    { at: AT_DOOR.wide, until: 5.3, view: { x: 600, y: 440, zoom: 2.9 } },
    {
      at: AT_DOOR.down[0],
      until: AT_DOOR.down[1],
      view: { x: 625, y: 526, zoom: 6 },
    },
    { at: 6.4, until: 7.8, view: { x: 625, y: 528, zoom: 6.2 } },
    cut(AT_DOOR.together, { ...TOGETHER, zoom: 2.56 }),
    { at: AT_DOOR.together, until: 12.6, view: TOGETHER },
    cut(AT_DOOR.toTag, { x: 625, y: 566, zoom: 9.6 }),
    {
      at: AT_DOOR.toTag,
      until: AT_DOOR.toVoltkit,
      view: { x: 625, y: 565, zoom: 10 },
    },
    cut(AT_DOOR.toVoltkit, { x: 634, y: 470, zoom: 4.3 }),
    { at: AT_DOOR.toVoltkit, until: 17.6, view: { x: 638, y: 468, zoom: 4.4 } },
    cut(AT_DOOR.toTen, { x: 592, y: 466, zoom: 4.4 }),
    { at: AT_DOOR.toTen, until: 21.1, view: { x: 596, y: 470, zoom: 4.55 } },
    cut(AT_DOOR.toStep, { x: 536, y: 512, zoom: 9 }),
    {
      at: AT_DOOR.toStep,
      until: AT_DOOR.toMossloth,
      view: { x: 543, y: 520, zoom: 9 },
    },
    cut(AT_DOOR.toMossloth, { x: 694, y: 486, zoom: 4.2 }),
    cut(AT_DOOR.toLift, { x: 650, y: 476, zoom: 2.36 }),
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: AT_DOOR.knock,
      to: AT_DOOR.toLatch,
      y: 700,
      sound: { x: 540, size: 176, tilt: -0.06 },
    },
    {
      text: "clack",
      from: AT_DOOR.slips,
      to: AT_DOOR.wide,
      y: 560,
      sound: { x: 470, size: 96, tilt: -0.1 },
    },
    {
      text: "creeeak",
      from: 3.85,
      to: 5.35,
      y: 430,
      sound: { x: 560, size: 100, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: AT_DOOR.toLatch, loud: 0.9 },
    { kind: "door-knock", at: AT_DOOR.knock, loud: 1.2 },
    { kind: "rain", at: AT_DOOR.toLatch, for: 2.3, loud: 0.9 },
    { kind: "rain", at: 3.55, for: AT_DOOR.seconds - 3.55, loud: 1.25 },
    { kind: "wind", at: 1.3, for: 7 },
    ...AT_DOOR.gusts.map(([from, to]) => ({
      kind: "door-rattle",
      at: from,
      for: to - from,
    })),
    { kind: "latch-slip", at: AT_DOOR.slips },
    { kind: "door-creak", at: AT_DOOR.opens[0] },
    { kind: "thunder", at: AT_DOOR.lightning + 0.35, loud: 0.9 },
    { kind: "jump", at: AT_DOOR.together, loud: 0.8 },
  ],
  music: [{ from: 8.05, to: AT_DOOR.toLift, piece: "a-customer", stops: true }],
};
