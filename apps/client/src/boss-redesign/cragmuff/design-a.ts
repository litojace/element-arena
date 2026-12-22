// Direction A: today's ram, on today's skeleton, brought up to its painting.
import { DEG, vec } from "../kit/view";
import { paintAtlas } from "../kit/atlas";
import { buildOf } from "./build";
import type { CragmuffDesign } from "./design";
import { RAID } from "./palette";
import { cragmuffPieces, type Measures } from "./pieces";

const MEASURES: Measures = {
  materials: RAID,
  coat: {
    center: vec(0, 102, -10),
    size: vec(74, 47, 84),
    lock: 50,
    rows: 7,
    sweep: 0.55,
    seed: 7,
  },
  head: { x: 55, y: 43, z: 48 },
  faceYaw: [0, 33, 78, 135, 180].map((d) => d * DEG),
  horn: { radius: 40, thick: 17, turns: 1.34, rings: 15 },
  coils: [
    {
      back: [],
      front: [
        { x: -68, y: -12, away: -1, open: 0.72 },
        { x: 68, y: -12, away: 1, open: 0.72 },
      ],
    },
    {
      back: [{ x: 56, y: -10, away: 1, open: 0.62 }],
      front: [{ x: -54, y: -12, away: -1, open: 1 }],
    },
    {
      back: [{ x: -20, y: -17, away: -1, open: 0.95 }],
      front: [{ x: -28, y: -10, away: -1, open: 1 }],
    },
    {
      back: [{ x: -36, y: -12, away: -1, open: 0.6 }],
      front: [{ x: 38, y: -10, away: 1, open: 0.9 }],
    },
    {
      back: [
        { x: -68, y: -12, away: -1, open: 0.72 },
        { x: 68, y: -12, away: 1, open: 0.72 },
      ],
      front: [],
    },
  ],
  grow: [1, 1.12, 1.24],
  leg: { length: 46, width: 15 },
  hips: {
    FL: vec(34, 46, 42),
    FR: vec(-34, 46, 42),
    BL: vec(33, 46, -56),
    BR: vec(-33, 46, -56),
  },
  core: vec(0, 66, 82),
  tuft: 1.22,
  tail: 30,
};

export const CRAGMUFF_A: CragmuffDesign = {
  name: "a",
  build: buildOf(MEASURES, vec(0, 128, 88), vec(0, 102, -98)),
  paint: () => paintAtlas(cragmuffPieces(MEASURES)),
};
