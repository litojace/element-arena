/** Episode 1, the road: the fastest delivery ever, and the slowest fall. */
import type { SceneScript } from "../../engine/scene";
import { groundAt } from "../../places/woods-ground";

export const ROAD = {
  /** Cuts: Pyranda runs, Mossloth steps, the trip, who watches, the fall. */
  runs: 3.6,
  steps: 5.7,
  looksBack: 7.7,
  trip: 9.1,
  watch: 10.1,
  fall: 11.9,
  bubble: 12.7,
  lands: 15.4,
  /** The lid is up from the landing until here. */
  shuts: 15.9,
  /** The other two come running back to the box, and are there. */
  gathers: 16.7,
  here: 18.6,
  knock: 23.2,
  seconds: 28.2,
} as const;
/** How steep the hill is, and where the road's middle is. */
export const HILL = 0.15;
export const ROAD_Y = 732;
/** The camera's height over the road's middle, as it looks along it. */
const LOOK = 566;
const down = (x: number, zoom: number) => ({
  x,
  y: groundAt(LOOK, x, HILL),
  zoom,
});
const cut = (at: number, view: { x: number; y: number; zoom: number }) => ({
  at,
  until: at,
  view,
});
const run = (
  at: number,
  until: number,
  view: { x: number; y: number; zoom: number },
) => ({ at, until, view, steady: true });

export const ON_THE_ROAD: SceneScript = {
  name: "ep1-on-the-road",
  seconds: ROAD.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [ROAD.runs, ROAD.steps, ROAD.looksBack, ROAD.watch, ROAD.fall],
  lines: [
    {
      id: "fastest",
      who: "voltkit",
      text: "Fastest delivery ever!",
      at: 0.8,
      until: 3.3,
    },
    { id: "wait", who: "pyranda", text: "Wait!", at: 3.95, until: 5.55 },
    {
      id: "is-it-okay",
      who: "pyranda",
      text: "Is it okay?\nIs it broken?\nIs it mad?",
      at: 18.8,
      until: 22.6,
    },
    {
      id: "see-fine",
      who: "voltkit",
      text: "See? It’s fine. It loves us.",
      at: 24.3,
      until: 27.4,
    },
  ],
  screams: [
    {
      id: "scream-trip",
      who: "voltkit",
      text: "",
      at: ROAD.trip + 0.04,
      until: ROAD.trip + 0.8,
      loud: 1.3,
    },
  ],
  faces: {
    mossloth: [
      { from: 0, mood: "normal" },
      // It has not turned round. Its eye goes to the box, though.
      { from: ROAD.knock + 0.5, mood: "normal", gaze: "left" },
    ],
    voltkit: [
      { from: 0, mood: "happy" },
      { from: ROAD.trip + 0.05, mood: "surprised" },
      { from: ROAD.gathers, mood: "worried" },
      { from: 21.5, mood: "listening" },
      { from: ROAD.knock + 0.05, mood: "surprised" },
      { from: 24.1, mood: "happy" },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: ROAD.watch, mood: "surprised" },
      { from: ROAD.gathers, mood: "worried" },
      { from: ROAD.knock + 0.08, mood: "surprised" },
      { from: 24.4, mood: "worried" },
    ],
  },
  camera: [
    cut(0, down(1230, 2.62)),
    run(0, ROAD.runs, down(1770, 2.62)),
    cut(ROAD.runs, down(1300, 2.8)),
    run(ROAD.runs, ROAD.steps, down(1610, 2.8)),
    cut(ROAD.steps, { x: 1360, y: LOOK, zoom: 2.8 }),
    cut(ROAD.looksBack, down(1700, 2.62)),
    run(ROAD.looksBack, ROAD.trip + 0.1, down(1920, 2.62)),
    { at: ROAD.trip + 0.1, until: 10.05, view: down(1960, 2.62) },
    cut(ROAD.watch, down(1918, 2.12)),
    cut(ROAD.fall, { x: 1480, y: LOOK - 26, zoom: 2.5 }),
    { at: 12.4, until: 16, view: { x: 1476, y: LOOK, zoom: 2.72 } },
    {
      at: ROAD.gathers - 0.3,
      until: ROAD.here + 0.1,
      view: { x: 1423, y: LOOK, zoom: 2.38 },
    },
    { at: 19, until: 27, view: { x: 1423, y: LOOK, zoom: 2.45 } },
  ],
  soundWords: [
    {
      text: "knock",
      from: ROAD.knock,
      to: ROAD.knock + 1,
      y: 610,
      sound: { x: 560, size: 104, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "birds", at: 0, for: ROAD.seconds, loud: 0.8 },
    { kind: "glide", at: 0, for: ROAD.runs },
    { kind: "steps", at: ROAD.runs, for: ROAD.steps - ROAD.runs, loud: 0.8 },
    { kind: "slow-step", at: 6.85 },
    { kind: "glide", at: ROAD.looksBack, for: ROAD.trip - ROAD.looksBack },
    { kind: "trip", at: ROAD.trip },
    { kind: "steps", at: ROAD.watch, for: 1, loud: 0.8 },
    { kind: "steps", at: ROAD.gathers, for: ROAD.here - ROAD.gathers },
    { kind: "jump", at: ROAD.trip + 0.12 },
    { kind: "bubble", at: ROAD.bubble, for: ROAD.lands - ROAD.bubble },
    { kind: "soft-thud", at: ROAD.lands },
    { kind: "lid-rap", at: ROAD.shuts - 0.02, loud: 0.5 },
    { kind: "box-knock", at: ROAD.knock, loud: 0.95 },
  ],
  outdoors: [{ from: 0, to: ROAD.seconds }],
  music: [
    { from: 0, to: ROAD.trip, piece: "off-we-go", stops: true },
    // Its last note falls as the box lands, and rings on.
    { from: ROAD.bubble, to: ROAD.lands + 1.6, piece: "slow-fall" },
    { from: 26.2, to: 29, piece: "tune-button" },
  ],
};
