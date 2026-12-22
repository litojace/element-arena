// Direction A: today's cat of ink, brought up to its painting. One poured
// form, head into belly into tail, with currents turning in it.
import { vec } from "../kit/view";
import { buildOf } from "./build";
import type { InkpurrDesign } from "./design";
import { NIGHT } from "./palette";
import { inkpurrPieces, type Measures } from "./pieces";

const MEASURES: Measures = {
  materials: NIGHT,
  body: [
    { at: vec(0, 28, 14), size: vec(70, 54, 60) },
    { at: vec(0, -14, 4), size: vec(80, 50, 66) },
    { at: vec(0, -10, -40), size: vec(56, 40, 58) },
  ],
  face: {
    radius: 69,
    eyes: -20,
    gem: -51,
    mouth: 5,
    grin: 1.12,
    eye: { w: 20, h: 13.5, apart: 0.54 },
  },
  shoulder: vec(52, -24, 38),
  tail: {
    root: vec(-14, -10, -76),
    curve: [
      vec(0, 0, 0),
      vec(-58, -24, -48),
      vec(-122, 32, -66),
      vec(-76, 96, -36),
    ],
    thick: [27, 11],
    moon: 1.26,
  },
  ear: { root: vec(36, 60, 12), tip: vec(19, 56, -4), half: 24 },
  drips: [
    [1, vec(34, -54, 28), 17],
    [1, vec(-46, -48, 10), 13],
    [1, vec(4, -52, -48), 15],
    [2, vec(-14, -58, 34), 22],
    [2, vec(56, -44, -8), 18],
    [3, vec(14, -58, 40), 27],
    [3, vec(-62, -40, -14), 21],
    [3, vec(-22, -54, -52), 24],
  ],
};

export const INKPURR_A: InkpurrDesign = {
  name: "a",
  build: buildOf(MEASURES),
  pieces: () => inkpurrPieces(MEASURES),
};
