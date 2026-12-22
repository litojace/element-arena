// Direction B: the night itself, poured into a cat. It rises out of its
// puddle with its back arched and its ink streaming, stars and a band of
// light inside it, and holds the moon over its own head.
import { vec } from "../kit/view";
import { buildOf } from "./build";
import type { InkpurrDesign } from "./design";
import { NIGHT, type Materials } from "./palette";
import { inkpurrPieces, type Measures } from "./pieces";
import { paintSky } from "./sky";

const MIDNIGHT: Materials = {
  ...NIGHT,
  ink: ["#070820", "#0e1036", "#191a58", "#2c2a86", "#4a43b8", "#7f78e6"],
  flow: "#6a55e0",
  deepGlow: "#8a3fd0",
  bright: "#b7a8ff",
  cool: "#9fd0ff",
  line: "#05051a",
};
const MEASURES: Measures = {
  materials: MIDNIGHT,
  body: [
    { at: vec(0, 20, 34), size: vec(68, 50, 50) },
    { at: vec(0, 36, -30), size: vec(50, 62, 50) },
    { at: vec(0, -34, -6), size: vec(56, 50, 48) },
    { at: vec(0, -74, -4), size: vec(66, 16, 52) },
  ],
  face: {
    radius: 67,
    eyes: -14,
    gem: -45,
    mouth: 11,
    grin: 1.62,
    eye: { w: 22, h: 14.5, apart: 0.56 },
  },
  shoulder: vec(37, -26, 26),
  tail: {
    root: vec(-10, -30, -58),
    curve: [
      vec(0, 0, 0),
      vec(-92, -26, -62),
      vec(-134, 84, -92),
      vec(-62, 148, -34),
    ],
    thick: [24, 8],
    moon: 1.55,
  },
  ear: { root: vec(38, 54, 30), tip: vec(24, 64, -8), half: 23 },
  wisps: [
    {
      root: vec(14, 84, -34),
      curve: [vec(0, 0, 0), vec(4, 22, -6), vec(18, 34, -22), vec(8, 52, -34)],
      width: 15,
    },
    {
      root: vec(-14, 86, -40),
      curve: [
        vec(0, 0, 0),
        vec(-6, 20, -8),
        vec(-22, 30, -26),
        vec(-10, 46, -44),
      ],
      width: 14,
    },
    {
      root: vec(4, 60, -66),
      curve: [vec(0, 0, 0), vec(8, 14, -18), vec(4, 22, -38), vec(-8, 40, -46)],
      width: 15,
    },
    {
      root: vec(38, 32, -46),
      curve: [
        vec(0, 0, 0),
        vec(18, 8, -10),
        vec(30, 20, -18),
        vec(30, 38, -26),
      ],
      width: 13,
    },
    {
      root: vec(-38, 32, -46),
      curve: [
        vec(0, 0, 0),
        vec(-18, 8, -10),
        vec(-30, 20, -18),
        vec(-30, 38, -26),
      ],
      width: 13,
    },
    {
      root: vec(0, 14, -72),
      curve: [vec(0, 0, 0), vec(-6, 6, -20), vec(-4, 12, -34), vec(4, 28, -44)],
      width: 14,
    },
  ],
  drips: [
    [1, vec(40, -74, 20), 11],
    [1, vec(-48, -74, 6), 9],
    [2, vec(-14, -80, 34), 12],
    [3, vec(14, -80, -34), 13],
    [3, vec(-34, -78, -24), 12],
  ],
  depths: paintSky,
};

export const INKPURR_B: InkpurrDesign = {
  name: "b",
  build: buildOf(MEASURES),
  pieces: () => inkpurrPieces(MEASURES),
};
