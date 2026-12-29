/**
 * Coilworks' two yards in the rain (chapter 7, panels 6 and 8; painted by
 * scenery/paint/switchyard.ts, magnet-yard*.ts, yard-gate.ts): the Switchyard
 * with Auralynx's transformer, the Magnet Yard by night and on an evening
 * long ago, and what lies past its far gate.
 *
 * A champion is 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at
 * any depth, up to where the `floor` ends. The transformer's lid, to stand on,
 * is at 57.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { LOW_RIGHT } from "./ground-lights";

const STORM: ScenePiece[] = [{ picture: "coilworks-sky" }];

/** The gravel, up to the far wagons. */
const SWITCHYARD: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "a lever", from: 745, to: 820, foot: 25 },
    { what: "the transformer", from: 1040, to: 1740, foot: 27 },
    { what: "a lever", from: 2670, to: 2735, foot: 25 },
  ],
};

/** The gravel, up to the fence. */
const MAGNET_YARD: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "the wagons", from: 150, to: 880, foot: 20 },
    { what: "a magnet", from: 1145, to: 1435, foot: 25 },
    { what: "a magnet", from: 2165, to: 2455, foot: 25 },
    { what: "the lamp", from: 2600, to: 2645, foot: 24 },
    { what: "the wagons", from: 2770, to: 3480, foot: 20 },
  ],
};

/** The gravel, up to the wall. */
const GATE: Floor = {
  eye: 44,
  wall: 33,
  things: [
    { what: "a magnet", from: 530, to: 990, foot: 16 },
    { what: "the lever", from: 1255, to: 1370, foot: 28 },
    { what: "the stair", from: 1515, to: 2085, foot: 31 },
    { what: "a magnet", from: 2610, to: 3065, foot: 16 },
  ],
};

export const SWITCHYARD_BACKDROPS = {
  /** The town behind it is out. */
  switchyard: {
    layers: {
      far: [{ picture: "coilworks-sky-out" }],
      mid: [{ picture: "switchyard" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    floor: SWITCHYARD,
    light: "moon",
  },
  /** Close on a face there: the yard out of focus. */
  "switchyard-close": {
    layers: {
      far: [{ picture: "coilworks-sky-out-soft" }],
      mid: [{ picture: "switchyard-soft" }],
    },
    ground: "painted",
    floor: SWITCHYARD,
    light: "moon",
  },
  "magnet-yard": {
    layers: {
      far: STORM,
      mid: [{ picture: "magnet-yard" }],
      near: [
        { picture: "coilworks-rain" },
        { picture: "magnet-bucket", anchor: "left" },
      ],
    },
    ground: "painted",
    floor: MAGNET_YARD,
    light: "moon",
  },
  /** The yard on an evening before the storm, the sun still up. */
  "magnet-yard-evening": {
    layers: {
      far: [{ picture: "coilworks-evening" }],
      mid: [{ picture: "magnet-yard-evening" }],
    },
    ground: "painted",
    floor: MAGNET_YARD,
    light: "late",
    // It stands in the picture, at 42 across: to the right of Superpup, the
    // only one whose shade isn't painted (chapter-7-yard.ts).
    shadows: LOW_RIGHT,
  },
  /** Past the far gate: the Ring's great stair, dark, and the last lever. */
  "yard-gate": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [{ picture: "yard-gate" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    floor: GATE,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
