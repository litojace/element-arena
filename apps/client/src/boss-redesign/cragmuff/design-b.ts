// Direction B: the mountain itself got up and walked. A high shoulder with
// snow-white wool on top, a shaggy skirt of stone-brown locks almost to the
// floor, a ridge of amber down its back, and a low head under vast horns.
import { smooth, type Ramp } from "../kit/color";
import { DEG, vec, type Vec } from "../kit/view";
import { buildOf } from "./build";
import type { CragmuffDesign } from "./design";
import { RAID } from "./palette";
import { cragmuffPieces, type Measures } from "./pieces";

const SNOW: Ramp = [
  "#67636c",
  "#9d9aa3",
  "#cbc7ca",
  "#ebe7e2",
  "#fbf9f3",
  "#ffffff",
];
/** From the skirt up: stone, oat, then snow. */
const STRATA: [above: number, wool: Ramp][] = [
  [152, SNOW],
  [92, ["#4d3b2c", "#7f6a50", "#ac9676", "#d0bd99", "#e9dabb", "#fbf1d6"]],
  [-99, ["#33251c", "#574333", "#7d654d", "#a1876a", "#c2a98a", "#dcc8a8"]],
];
/** The shoulders rise to a peak; the back falls away from it. */
const mountain = (p: Vec, n: Vec): Vec => {
  const peak = smooth(-78, 26, p.z) * (1 - 0.55 * smooth(40, 84, p.z));
  return vec(
    p.x * (1 - 0.16 * peak * Math.max(0, n.y)),
    p.y + 62 * peak * Math.max(0, n.y + 0.15),
    p.z,
  );
};

const MEASURES: Measures = {
  materials: { ...RAID, cream: SNOW },
  coat: {
    center: vec(0, 86, -10),
    size: vec(80, 50, 86),
    lock: 40,
    long: 1.5,
    rows: 9,
    sweep: 0.35,
    form: mountain,
    wool: (p) => STRATA.find(([above]) => p.y > above)![1],
    seed: 23,
  },
  head: { x: 50, y: 39, z: 45 },
  faceYaw: [0, 33, 78, 135, 180].map((d) => d * DEG),
  horn: { radius: 53, thick: 22, turns: 1.3, rings: 17 },
  coils: [
    {
      back: [],
      front: [
        { x: -79, y: -20, away: -1, open: 0.84 },
        { x: 79, y: -20, away: 1, open: 0.84 },
      ],
    },
    {
      back: [{ x: 68, y: -20, away: 1, open: 0.66 }],
      front: [{ x: -64, y: -18, away: -1, open: 1 }],
    },
    {
      back: [{ x: -44, y: -25, away: -1, open: 0.95 }],
      front: [{ x: -34, y: -16, away: -1, open: 1 }],
    },
    {
      back: [{ x: -50, y: -20, away: -1, open: 0.66 }],
      front: [{ x: 58, y: -18, away: 1, open: 0.95 }],
    },
    {
      back: [
        { x: -79, y: -20, away: -1, open: 0.84 },
        { x: 79, y: -20, away: 1, open: 0.84 },
      ],
      front: [],
    },
  ],
  grow: [1, 1.08, 1.16],
  leg: { length: 40, width: 17 },
  hips: {
    FL: vec(38, 40, 44),
    FR: vec(-38, 40, 44),
    BL: vec(36, 40, -56),
    BR: vec(-36, 40, -56),
  },
  core: vec(0, 54, 84),
  tuft: 1.15,
  tail: 26,
  ridge: [
    { root: vec(0, 180, 22), grows: vec(0, 1, 0.1), length: 74, width: 27 },
    {
      root: vec(16, 174, 14),
      grows: vec(0.6, 1, -0.05),
      length: 66,
      width: 22,
    },
    {
      root: vec(-17, 170, 4),
      grows: vec(-0.5, 1, -0.2),
      length: 46,
      width: 19,
    },
    { root: vec(0, 158, -20), grows: vec(0, 1, -0.45), length: 50, width: 21 },
    { root: vec(0, 134, -54), grows: vec(0, 1, -0.75), length: 40, width: 17 },
  ],
};

export const CRAGMUFF_B: CragmuffDesign = {
  name: "b",
  build: buildOf(MEASURES, vec(0, 106, 92), vec(0, 80, -98)),
  pieces: () => cragmuffPieces(MEASURES),
};
