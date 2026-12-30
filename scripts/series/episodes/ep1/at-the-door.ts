/** Episode 1, the door: something knocks, the wind does the rest, and there
 *  is only a box. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";

export const AT_DOOR = {
  /** It begins on the cut from the box alone (the-box-alone.ts). The next cuts: in
   *  on the tag, to Voltkit and Mossloth, to the ten, to the wet step, and to all
   *  three. */
  together: 7.9,
  toLabel: 10.4,
  toTag: 13.1,
  toVoltkit: 14,
  toTen: 17.6,
  /** "What's the ten for?" */
  asked: 18.95,
  /** He has no answer: the stars in his eyes go out, he looks down at the ten,
   *  and three dots come one by one, stand, and go. */
  toStep: 20.8,
  dims: 20.95,
  looksDown: 21.17,
  dots: [21.1, 21.35, 21.6],
  dotsGo: 22.15,
  toMossloth: 22.2,
  toLift: 24.3,
  /** Pyranda is seen to go before a picture without him, and to come back. */
  backsOff: [
    [12.66, 13.1],
    [20.42, 20.8],
  ],
  leansIn: [
    [17.52, 17.98],
    [24.24, 24.72],
  ],
  /** And with his own word they are back. */
  shines: 24.45,
  seconds: 27.6,
} as const;

/** Voltkit and the box, with room to hop. */
const CUSTOMER = { x: 631, y: 481, zoom: 3.75 } as const;
/** Pyranda, nose to the label, and Voltkit over it. */
const LABEL = { x: 692, y: 478, zoom: 3.42 } as const;
/** All three and the box, each where they were; and in a little. */
const LIFT = { x: 630, y: 487, zoom: 2.6 } as const;
const GRAB = { x: 630, y: 489, zoom: 2.66 } as const;

/** His eyes open, his mouth a short line. */
const AT_A_LOSS = { mood: "listening" } as const;

export const AT_THE_DOOR: SceneScript = {
  name: "ep1-at-the-door",
  seconds: AT_DOOR.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [
    AT_DOOR.toLabel,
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
      faint: true,
    },
    {
      id: "easy",
      who: "voltkit",
      text: "“The last door.” End of the road. Easy!",
      at: 14.3,
      until: AT_DOOR.toTen,
      early: 0.25,
    },
    {
      id: "ten-for",
      who: "pyranda",
      text: "Wait… what’s the ten for?",
      at: 17.7,
      until: 20.7,
      faint: true,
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
      until: 27.25,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // Eyes like stars; then very sure of itself.
      { from: AT_DOOR.together, mood: "normal" },
      { from: AT_DOOR.toVoltkit, mood: "determined", gaze: "down" },
      { from: 15.15, mood: "normal" },
      { from: 16.6, mood: "happy" },
      // Asked, he looks up at Pyranda; and his eyes stay open from here on.
      { from: AT_DOOR.asked, ...AT_A_LOSS, gaze: "right" },
      ...(
        [
          { from: AT_DOOR.dims, ...AT_A_LOSS, gaze: "right", dims: 0.2 },
          { from: AT_DOOR.looksDown, ...AT_A_LOSS, gaze: "down-right" },
          // (To who speaks.)
          { from: 22.7, ...AT_A_LOSS, gaze: "left" },
          { from: AT_DOOR.toLift, ...AT_A_LOSS },
        ] as const
      ).map((it) => ({ ...it, plain: true, sudden: true })),
      { from: AT_DOOR.shines, ...AT_A_LOSS, dims: 0.2, sudden: true },
      { from: 24.85, mood: "normal" },
    ],
    pyranda: [
      { from: AT_DOOR.together, mood: "surprised" },
      { from: 10.2, mood: "worried" },
    ],
  },
  camera: [
    cut(AT_DOOR.together, { ...CUSTOMER, zoom: 3.64 }),
    { at: AT_DOOR.together, until: AT_DOOR.toLabel, view: CUSTOMER },
    cut(AT_DOOR.toLabel, { ...LABEL, zoom: 3.34 }),
    { at: AT_DOOR.toLabel, until: AT_DOOR.toTag, view: LABEL },
    cut(AT_DOOR.toTag, { x: 629, y: 580, zoom: 8.4 }),
    {
      at: AT_DOOR.toTag,
      until: AT_DOOR.toVoltkit,
      view: { x: 629, y: 578, zoom: 8.7 },
    },
    cut(AT_DOOR.toVoltkit, { x: 634, y: 483, zoom: 3.72 }),
    { at: AT_DOOR.toVoltkit, until: 17.5, view: { x: 638, y: 484, zoom: 3.8 } },
    cut(AT_DOOR.toTen, { x: 692, y: 481, zoom: 3.4 }),
    { at: AT_DOOR.toTen, until: 20.7, view: { x: 692, y: 485, zoom: 3.48 } },
    // (Room over his head for the dots, and the box down to its number.)
    cut(AT_DOOR.toStep, { x: 621, y: 495, zoom: 4.28 }),
    {
      at: AT_DOOR.toStep,
      until: AT_DOOR.toMossloth,
      view: { x: 621, y: 495, zoom: 4.34 },
    },
    cut(AT_DOOR.toMossloth, { x: 571, y: 486, zoom: 3.75 }),
    cut(AT_DOOR.toLift, LIFT),
    { at: AT_DOOR.toLift + 0.7, until: AT_DOOR.toLift + 2.3, view: GRAB },
  ],
  soundWords: [
    ...AT_DOOR.dots.map((from, i) => ({
      ...{ text: ".", from, to: AT_DOOR.dotsGo, y: 352 },
      sound: { x: 552 + (i - 1) * 64, size: 180, tilt: 0, edge: 18 },
    })),
  ],
  sounds: [
    {
      kind: "rain",
      at: AT_DOOR.together,
      for: AT_DOOR.seconds - AT_DOOR.together,
      // (A hair under the rain of the box alone: "the ten" is said over it.)
      loud: 1.18,
    },
    { kind: "wind", at: AT_DOOR.together, for: 0.4 },
    { kind: "jump", at: AT_DOOR.together, loud: 0.8 },
  ],
  music: [
    { from: 8.05, to: AT_DOOR.toLift, piece: "everyday-visitor", stops: true },
  ],
};
