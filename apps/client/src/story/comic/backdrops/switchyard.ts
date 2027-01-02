/**
 * Coilworks' two yards in the rain (chapter 7, panels 6 and 8; modeled in
 * scripts/comic-blender/coil_switch and coil_magnets, the rain painted by
 * scenery/paint/switchyard.ts): the Switchyard
 * with Auralynx's transformer, the Magnet Yard by night and on an evening
 * long ago, and what lies past its far gate.
 *
 * A champion is 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at
 * any depth, up to where the `floor` ends. The transformer's lid, to stand on,
 * is at 57.
 */
import type { Backdrop, Floor } from "./backdrop";
import {
  GATE_STORM,
  softly,
  SWITCHYARD_STORM,
  YARD_STORM,
} from "./split-storm";
import {
  RAIN_BEHIND,
  RAIN_FAR,
  rainLands,
  rainNear,
  type RainLight,
} from "./rain";

/** The Switchyard's signals. */
const SIGNALS: RainLight[] = [
  { x: 640, y: 275, r: 210, color: "#ff5a4a" },
  { x: 940, y: 365, r: 170, color: "#5c8dff" },
  { x: 2430, y: 325, r: 170, color: "#ffc93c" },
  { x: 2960, y: 330, r: 210, color: "#ffc93c" },
];
/** The Magnet Yard's lamp. */
const LAMP: RainLight[] = [{ x: 2534, y: 358, r: 330, color: "#ffc93c" }];
/** The Ring's coils over the far gate. */
const COILS: RainLight[] = [
  { x: 1428, y: 145, r: 230, color: "#8fc8ff" },
  { x: 2170, y: 145, r: 230, color: "#8fc8ff" },
];

/** The gravel, up to the far wagons. */
const SWITCHYARD: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "a lever", from: 745, to: 820, foot: 25 },
    {
      what: "the transformer",
      from: 1040,
      to: 1740,
      foot: 27,
      surface: { back: 60, front: 56.6 },
    },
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
      far: [...SWITCHYARD_STORM, RAIN_FAR],
      mid: [
        { picture: "switchyard" },
        rainLands({
          floor: SWITCHYARD,
          lights: SIGNALS,
          // The transformer's lid.
          ledges: [{ y: 372, from: 1115, to: 1660 }],
          puddles: [
            { x: 975, y: 795, w: 210 },
            { x: 2700, y: 772, w: 350 },
          ],
        }),
      ],
      near: [rainNear(SIGNALS)],
    },
    ground: "painted",
    floor: SWITCHYARD,
    light: "moon",
  },
  /** Close on a face there: the yard out of focus. */
  "switchyard-close": {
    layers: {
      far: softly(SWITCHYARD_STORM),
      mid: [{ picture: "switchyard-soft" }, RAIN_BEHIND],
    },
    ground: "painted",
    floor: SWITCHYARD,
    light: "moon",
  },
  "magnet-yard": {
    layers: {
      far: [...YARD_STORM, RAIN_FAR],
      mid: [
        { picture: "magnet-yard" },
        rainLands({
          floor: MAGNET_YARD,
          lights: LAMP,
          puddles: [
            { x: 985, y: 794, w: 330 },
            { x: 2620, y: 808, w: 390 },
          ],
        }),
      ],
      near: [rainNear(LAMP), { picture: "magnet-bucket", anchor: "left" }],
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
  },
  /** Past the far gate: the Ring's great stair, dark, and the last lever. */
  "yard-gate": {
    layers: {
      far: [...GATE_STORM, RAIN_FAR],
      mid: [
        { picture: "yard-gate" },
        rainLands({
          floor: GATE,
          lights: COILS,
          // The wall's rail, between the magnets and the stair.
          ledges: [
            { y: 296, from: 1010, to: 1620 },
            { y: 296, from: 1980, to: 2590 },
          ],
          puddles: [
            { x: 1240, y: 820, w: 230 },
            { x: 2210, y: 808, w: 280 },
          ],
        }),
      ],
      near: [rainNear(COILS)],
    },
    ground: "painted",
    floor: GATE,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
