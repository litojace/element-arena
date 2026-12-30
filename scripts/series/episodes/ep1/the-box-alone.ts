/** Nobody at the door: it knocks, the latch slips, and a box stands in the rain.
 *  Everything the picture and the sound must agree on is a number here. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { BEDS } from "../../sound/beds";
import { fromDb } from "../../sound/dsp";

export const BOX_ALONE = {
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
  /** Cut: to the whole door. */
  wide: 3.4,
  opens: [3.55, 5.55],
  /** The picture goes down to the box, and stays with it. */
  down: [5.35, 6.35],
  lightning: 6.55,
  /** So close that the clap comes with its light. */
  thunder: 6.73,
  /** The box alone, and the thunder rolling out. Then Voltkit is off the table
   *  and out past it: a streak, no more. */
  dashes: [8.4, 8.7],
  seconds: 8.7,
} as const;

/** How much louder that clap is than one is made, in dB: the owner's choice, by
 *  ear (30 Dec). Under words it is no louder than any other. */
export const ROARS_DB = 10.8;
const ROARS = {
  loud: fromDb(ROARS_DB),
  under: BEDS["thunder-near"].under + ROARS_DB,
  peaks: -2.4,
  // It rolls out over the rest that follows, evenly, and is gone by the words.
  rolls: [
    { after: 0.7, db: 0 },
    { after: 0.85, db: 2 },
    { after: 1, db: 5.5 },
    { after: 1.13, db: 3 },
    { after: 1.35, db: 7 },
    { after: 1.55, db: 6.5 },
    { after: 1.65, db: 4 },
    { after: 1.8, db: 6 },
    { after: 2, db: 6 },
    { after: 2.27, db: 0 },
  ],
} as const;

export const THE_BOX_ALONE: SceneScript = {
  name: "ep1-the-box-alone",
  seconds: BOX_ALONE.seconds,
  cast: [],
  cuts: [BOX_ALONE.toLatch, BOX_ALONE.wide],
  lines: [],
  screams: [],
  camera: [
    cut(0, { x: 606, y: 452, zoom: 3 }),
    cut(BOX_ALONE.toLatch, { x: 684, y: 436, zoom: 7 }),
    {
      at: BOX_ALONE.toLatch,
      until: BOX_ALONE.wide - 0.1,
      view: { x: 688, y: 434, zoom: 7.7 },
    },
    cut(BOX_ALONE.wide, { x: 600, y: 474, zoom: 2.75 }),
    { at: BOX_ALONE.wide, until: 5.3, view: { x: 600, y: 486, zoom: 2.9 } },
    {
      at: BOX_ALONE.down[0],
      until: BOX_ALONE.down[1],
      view: { x: 625, y: 535, zoom: 6 },
    },
    // (It creeps on for as long as nobody comes.)
    {
      at: 6.4,
      until: BOX_ALONE.seconds,
      view: { x: 625, y: 538, zoom: 6.3 },
    },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: BOX_ALONE.knock,
      to: BOX_ALONE.toLatch,
      y: 700,
      sound: { x: 540, size: 176, tilt: -0.06 },
    },
    {
      text: "clack",
      from: BOX_ALONE.slips,
      to: BOX_ALONE.wide,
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
    { kind: "rain", at: 0, for: BOX_ALONE.toLatch, loud: 0.9 },
    { kind: "door-knock", at: BOX_ALONE.knock, loud: 1.2 },
    { kind: "rain", at: BOX_ALONE.toLatch, for: 2.3, loud: 0.9 },
    { kind: "rain", at: 3.55, for: BOX_ALONE.seconds - 3.55, loud: 1.25 },
    { kind: "wind", at: 1.3, for: BOX_ALONE.seconds - 1.3 },
    // Nobody is there; until somebody springs up.
    { kind: "thin-note", at: 1.4, for: BOX_ALONE.seconds - 0.1 - 1.4 },
    ...BOX_ALONE.gusts.map(([from, to]) => ({
      kind: "door-rattle",
      at: from,
      for: to - from,
    })),
    { kind: "latch-slip", at: BOX_ALONE.slips },
    { kind: "door-creak", at: BOX_ALONE.opens[0] },
    { kind: "thunder-near", at: BOX_ALONE.thunder, ...ROARS },
    { kind: "zip", at: BOX_ALONE.dashes[0], loud: 0.5 },
  ],
  music: [],
};
