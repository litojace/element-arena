/** Episode 1, the door: something knocks, the wind does the rest, and there
 *  is only a box. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";

export const AT_DOOR = {
  /** The one knock: the whole door shakes. The film then shows the three of
   *  them, and comes back at `toLatch`. */
  knock: 0.2,
  toLatch: 1.3,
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
  thunder: 7.15,
  /** Voltkit is off the table and out past the box: a streak, no more. */
  dashes: [7.6, 7.9],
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
    AT_DOOR.toLatch,
    AT_DOOR.wide,
    AT_DOOR.together,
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
      { from: 0, mood: "normal" },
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
    cut(AT_DOOR.wide, { x: 600, y: 474, zoom: 2.75 }),
    { at: AT_DOOR.wide, until: 5.3, view: { x: 600, y: 486, zoom: 2.9 } },
    {
      at: AT_DOOR.down[0],
      until: AT_DOOR.down[1],
      view: { x: 625, y: 535, zoom: 6 },
    },
    { at: 6.4, until: 7.8, view: { x: 625, y: 537, zoom: 6.2 } },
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
    ...AT_DOOR.dots.map((from, i) => ({
      ...{ text: ".", from, to: AT_DOOR.dotsGo, y: 352 },
      sound: { x: 552 + (i - 1) * 64, size: 180, tilt: 0, edge: 18 },
    })),
  ],
  sounds: [
    { kind: "rain", at: 0, for: AT_DOOR.toLatch, loud: 0.9 },
    { kind: "door-knock", at: AT_DOOR.knock, loud: 1.2 },
    { kind: "rain", at: AT_DOOR.toLatch, for: 2.3, loud: 0.9 },
    { kind: "rain", at: 3.55, for: AT_DOOR.seconds - 3.55, loud: 1.25 },
    { kind: "wind", at: 1.3, for: 7 },
    // Nobody is there; until somebody springs up.
    { kind: "thin-note", at: 1.4, for: AT_DOOR.together - 0.1 - 1.4 },
    ...AT_DOOR.gusts.map(([from, to]) => ({
      kind: "door-rattle",
      at: from,
      for: to - from,
    })),
    { kind: "latch-slip", at: AT_DOOR.slips },
    { kind: "door-creak", at: AT_DOOR.opens[0] },
    // (A roar, 5.3 dB over what it was: the owner, 30 Dec. Under the words after it
    // it is as low as it was.)
    { kind: "thunder-near", at: AT_DOOR.thunder, loud: 1.84, under: 8.3 },
    { kind: "zip", at: AT_DOOR.dashes[0], loud: 0.5 },
    { kind: "jump", at: AT_DOOR.together, loud: 0.8 },
  ],
  music: [
    { from: 8.05, to: AT_DOOR.toLift, piece: "everyday-visitor", stops: true },
  ],
};
