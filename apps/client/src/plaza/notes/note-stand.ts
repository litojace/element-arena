/**
 * What a note stands on at the fountain's rim: a round bronze foot with a
 * little of the night sky set in it, its shadow on the stone straight under
 * it. The same for all eight. Round the middle of its base at 0, 0.
 *
 * Measured on a model of the basin in Blender: the Plaza's camera looks down
 * on it by 39.4° (its 126 px across are 80 deep), so everything round that
 * lies flat is FLAT as deep as it is wide. The view is parallel: a note at
 * the back is as large as one in front.
 */
import { PLAZA_FOUNTAIN } from "../../../../../packages/shared/src/plaza";
import { BRONZE, NIGHT, NOTE_PEN } from "./note-tones";
import { disc, type Part } from "./picture-parts";

const FLAT = PLAZA_FOUNTAIN.ry / PLAZA_FOUNTAIN.rx;
const R = 11,
  /** How high its top is over the stone. */
  TOP = -2.6,
  SKY = 7.6,
  SHADOW = 14.5;
/** The room it takes round its middle (px), its shadow aside: round, so its
 * corners are free. */
export const STAND_BOXES = [
  { x0: -11.5, x1: 11.5, y0: TOP - 5.4, y1: 5.4 },
  { x0: -8, x1: 8, y0: TOP - 7.5, y1: 7.5 },
] as const;

const night = disc(0, TOP, SKY, SKY * FLAT);
export const NOTE_STAND: readonly Part[] = [
  {
    d: disc(0, 1.4 / FLAT, SHADOW),
    at: { x: 0, y: 0, size: 1 },
    fill: {
      round: [0, 1.4 / FLAT, SHADOW],
      stops: [
        [0, NOTE_PEN, 0.5],
        [0.7, NOTE_PEN, 0.34],
        [1, NOTE_PEN, 0],
      ],
    },
  },
  {
    d: `M${-R} ${TOP}V0A${R} ${R * FLAT} 0 0 0 ${R} 0V${TOP}Z`,
    fill: {
      line: [-R, 0, R, 0],
      stops: [
        [0, BRONZE.low],
        [0.3, BRONZE.lit],
        [0.6, BRONZE.mid],
        [1, BRONZE.low],
      ],
    },
    ink: NOTE_PEN,
  },
  { d: disc(0, TOP, R, R * FLAT), fill: BRONZE.mid, ink: NOTE_PEN },
  {
    d: "M-10 -3.4A10.2 6.2 0 0 1 8 -7",
    ink: BRONZE.lit,
    width: 1.1,
  },
  {
    d: night,
    fill: {
      round: [0, TOP, SKY],
      stops: [
        [0, NIGHT.near],
        [1, NIGHT.far],
      ],
    },
    ink: BRONZE.low,
    width: 0.8,
  },
  {
    d: "M0 -1L.26 -.26L1 0L.26 .26L0 1L-.26 .26L-1 0L-.26 -.26Z",
    at: { x: 0, y: TOP, size: 3.4 },
    fill: "#fff",
  },
];
