/** Episode 1, the slowest fall: what goes up comes down in its own time. */
import type { SceneScript } from "../../engine/scene";
import { LANDING, LOOK, MOSSLOTH_AT } from "./the-road";

export const SLOTH = {
  raises: 0.1,
  bubble: 1.05,
  lands: 3.7,
  /** The lid is up from the landing until here. */
  shuts: 4.25,
  gotIt: 4.3,
  /** The other two come running back to the box, and are there. */
  gathers: 4.85,
  here: 6.35,
  /** From here on the picture stays as it is, all three whole in it. */
  asks: 6.8,
  knock: 11.2,
  relief: 11.65,
  boasts: 12.2,
  seconds: 15.8,
} as const;
const NEAR_IT = { x: (LANDING.x + MOSSLOTH_AT.then) / 2, y: LOOK } as const;

export const SLOTH_TIME: SceneScript = {
  name: "ep1-sloth-time",
  seconds: SLOTH.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [],
  lines: [
    {
      id: "got-it",
      who: "mossloth",
      text: "…Got it.",
      at: SLOTH.gotIt,
      until: 5.9,
      lifted: 2,
    },
    {
      id: "is-it-okay",
      who: "pyranda",
      text: "Is it okay?\nIs it broken?\nIs it mad?",
      at: SLOTH.asks,
      until: 10.4,
    },
    {
      id: "see-fine",
      who: "voltkit",
      text: "See? It’s fine. It loves us.",
      at: SLOTH.boasts,
      until: 15.2,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "surprised" },
      { from: SLOTH.here, mood: "worried" },
      { from: SLOTH.knock, mood: "surprised", sudden: true },
      { from: SLOTH.boasts - 0.2, mood: "happy" },
    ],
    // (It hears it coming, and looks up; its own slow blink ends that.)
    mossloth: [
      { from: 0, mood: "listening", gaze: "up", lifted: true },
      { from: 2.6, mood: "normal" },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: SLOTH.knock, mood: "surprised", sudden: true },
      { from: SLOTH.relief, mood: "gentle" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { ...NEAR_IT, y: LOOK + 20, zoom: 2.5 } },
    { at: 0.5, until: 3.6, view: { ...NEAR_IT, y: LOOK + 54, zoom: 2.72 } },
    {
      // (There before Pyranda is, whose nose goes furthest left.)
      at: SLOTH.gathers - 0.4,
      until: SLOTH.here - 0.65,
      view: { x: 1246, y: LOOK + 71, zoom: 2.215 },
    },
  ],
  soundWords: [
    {
      text: "knock",
      from: SLOTH.knock,
      to: SLOTH.knock + 0.95,
      // Over the two of them: on the box there is a face, and so beside it.
      y: 440,
      sound: { x: 720, size: 104, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "birds", at: 0, for: SLOTH.seconds, loud: 0.8 },
    { kind: "trace-of-air", at: 0, for: SLOTH.seconds },
    { kind: "bubble-catches", at: SLOTH.bubble - 0.02 },
    { kind: "bubble", at: SLOTH.bubble, for: SLOTH.lands - SLOTH.bubble },
    { kind: "rush-down", at: SLOTH.bubble - 0.4 },
    { kind: "whistle-falling", at: 0, for: SLOTH.bubble },
    {
      kind: "whistle-sinking",
      at: SLOTH.bubble,
      for: SLOTH.lands - SLOTH.bubble,
    },
    { kind: "soft-thud", at: SLOTH.lands },
    { kind: "lid-rap", at: SLOTH.shuts - 0.02, loud: 0.5 },
    // From the first of them in the picture until both have stopped.
    {
      kind: "steps",
      at: SLOTH.gathers - 0.05,
      lands: [0, 0.23, 0.33, 0.4, 0.47, 0.53, 0.63, 0.67, 0.83, 0.9, 1.07, 1.1],
    },
    { kind: "box-knock", at: SLOTH.knock, loud: 0.95 },
  ],
  outdoors: [{ from: 0, to: SLOTH.seconds }],
  music: [
    // Its last note falls as the box lands, and rings on.
    { from: SLOTH.bubble, to: SLOTH.lands + 1.6, piece: "slow-fall" },
  ],
};
