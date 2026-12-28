// Direction A: today's ram, on today's skeleton, brought up to its painting.
import { storyPieces } from "./story-pieces";
import { shippedPage } from "../kit/shipped";
import { DEG, vec } from "../kit/view";
import { buildOf } from "./build";
import type { CragmuffDesign } from "./design";
import { ASCENDANT, RAID } from "./palette";
import { cragmuffPieces, type Measures } from "./pieces";

const MEASURES: Measures = {
  materials: RAID,
  coat: {
    center: vec(0, 102, -10),
    size: vec(71, 46, 80),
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
      back: [{ x: -34, y: -18, away: -1, open: 0.95 }],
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
  core: vec(0, 70, 65),
  tuft: 1.15,
  tail: 30,
  bursts: [
    { from: 2, toward: vec(0.62, 0.72, -0.15), crystal: [44, 24] },
    { from: 2, toward: vec(-0.55, 0.78, -0.35), crystal: [50, 26] },
    { from: 2, toward: vec(0.85, 0.1, 0.2), seam: 0.95 },
    { from: 2, toward: vec(-0.88, 0.05, -0.05), seam: 1 },
    { from: 2, toward: vec(0.3, 0.25, -0.9), seam: 0.95 },
    { from: 3, toward: vec(0.08, 0.92, -0.6), crystal: [74, 31] },
    { from: 3, toward: vec(0.8, 0.42, -0.6), crystal: [42, 23] },
    { from: 3, toward: vec(-0.82, 0.4, 0.15), crystal: [40, 22] },
    { from: 3, toward: vec(0.8, -0.3, -0.4), seam: 0.9 },
    { from: 3, toward: vec(-0.72, -0.28, -0.6), seam: 0.95 },
    { from: 2, toward: vec(-0.66, -0.1, 0.72), seam: 0.75 },
    { from: 2, toward: vec(0.68, -0.05, 0.74), seam: 0.75 },
    { from: 3, toward: vec(-0.35, 0, -0.95), seam: 1 },
  ],
};

export const CRAGMUFF_A: CragmuffDesign = {
  name: "a",
  build: buildOf(MEASURES, vec(0, 128, 88), vec(0, 102, -98)),
  pieces: (look) =>
    look === "story"
      ? storyPieces(cragmuffPieces(MEASURES), MEASURES)
      : cragmuffPieces(
          look === "ascendant"
            ? { ...MEASURES, materials: ASCENDANT }
            : MEASURES,
          look,
        ),
  pictures: {
    raid: shippedPage("cragmuff-a-raid"),
    ascendant: shippedPage("cragmuff-a-ascendant"),
    story: shippedPage("cragmuff-a-story"),
  },
};
