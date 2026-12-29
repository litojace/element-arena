/** Episode 1, the slowest fall: what goes up comes down in its own time. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { LANDING, LOOK, MOSSLOTH_AT } from "./the-road";

export const SLOTH = {
  raises: 0.25,
  bubble: 1.05,
  lands: 3.7,
  /** The lid is up from the landing until here. */
  shuts: 4.25,
  gotIt: 4.3,
  /** The other two come running back to the box, and are there. */
  gathers: 4.85,
  here: 6.35,
  /** Cut in on Pyranda and the box; then on Voltkit behind it. */
  toPyranda: 6.7,
  asks: 6.8,
  knock: 11.2,
  relief: 11.65,
  toVoltkit: 12,
  boasts: 12.2,
  seconds: 15.8,
} as const;
const NEAR_IT = { x: (LANDING.x + MOSSLOTH_AT.then) / 2, y: LOOK } as const;

export const SLOTH_TIME: SceneScript = {
  name: "ep1-sloth-time",
  seconds: SLOTH.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [SLOTH.toPyranda, SLOTH.toVoltkit],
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
    pyranda: [
      { from: 0, mood: "worried" },
      { from: SLOTH.knock, mood: "surprised", sudden: true },
      { from: SLOTH.relief, mood: "gentle" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { ...NEAR_IT, y: LOOK - 26, zoom: 2.5 } },
    { at: 0.5, until: 3.6, view: { ...NEAR_IT, zoom: 2.72 } },
    {
      // (There before Pyranda is, whose nose goes furthest left.)
      at: SLOTH.gathers - 0.4,
      until: SLOTH.here - 0.65,
      view: { x: 1246, y: LOOK, zoom: 2.215 },
    },
    cut(SLOTH.toPyranda, { x: 1186, y: 589, zoom: 3.68 }),
    {
      at: SLOTH.toPyranda,
      until: SLOTH.toVoltkit,
      view: { x: 1186, y: 589, zoom: 3.76 },
    },
    cut(SLOTH.toVoltkit, { x: 1262, y: 574, zoom: 4.6 }),
    {
      at: SLOTH.toVoltkit,
      until: SLOTH.seconds,
      view: { x: 1262, y: 574, zoom: 4.75 },
    },
  ],
  soundWords: [
    {
      text: "knock",
      from: SLOTH.knock,
      to: SLOTH.knock + 0.95,
      // Under it, on the road: over it there is a face.
      y: 1625,
      sound: { x: 780, size: 104, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "birds", at: 0, for: SLOTH.seconds, loud: 0.8 },
    { kind: "bubble", at: SLOTH.bubble, for: SLOTH.lands - SLOTH.bubble },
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
      at: SLOTH.gathers - 0.4,
      for: SLOTH.here - SLOTH.gathers + 0.05,
    },
    { kind: "box-knock", at: SLOTH.knock, loud: 0.95 },
  ],
  outdoors: [{ from: 0, to: SLOTH.seconds }],
  music: [
    // Its last note falls as the box lands, and rings on.
    { from: SLOTH.bubble, to: SLOTH.lands + 1.6, piece: "slow-fall" },
  ],
};
