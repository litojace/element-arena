// Direction A: today's cat of ink, brought up to its painting. One poured
// form, head into belly into tail, with currents turning in it.
import { shippedPage } from "../kit/shipped";
import { vec } from "../kit/view";
import { buildOf } from "./build";
import type { InkpurrDesign } from "./design";
import { NIGHT } from "./palette";
import { inkpurrPieces, type Measures } from "./pieces";

const MEASURES: Measures = {
  materials: NIGHT,
  body: [
    { at: vec(0, 28, 14), size: vec(67, 52, 58) },
    { at: vec(0, -14, 4), size: vec(76, 49, 63) },
    { at: vec(0, -10, -40), size: vec(54, 39, 55) },
  ],
  face: {
    radius: 67,
    eyes: -20,
    gem: -51,
    mouth: 5,
    grin: 1.12,
    eye: { w: 20, h: 13.5, apart: 0.54 },
  },
  shoulder: vec(50, -24, 37),
  tail: {
    root: vec(-14, -10, -76),
    curve: [
      vec(0, 0, 0),
      vec(-54, -22, -45),
      vec(-112, 28, -61),
      vec(-70, 88, -33),
    ],
    thick: [25, 10.5],
    moon: 1.22,
  },
  ear: { root: vec(34, 58, 12), tip: vec(17, 52, -4), half: 22 },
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
  boil: [
    [2, "a", vec(-40, 40, -34), 40],
    [2, "b", vec(44, 40, -30), 44],
    [2, "b", vec(-6, 20, -76), 40],
    [2, "a", vec(4, 50, -16), 34],
    [3, "a", vec(58, 30, -44), 50],
    [3, "b", vec(-60, 30, -40), 54],
    [3, "a", vec(-18, 14, -92), 48],
    [3, "b", vec(18, 50, -8), 42],
    [3, "b", vec(26, 14, -62), 46],
  ],
};

export const INKPURR_A: InkpurrDesign = {
  name: "a",
  build: buildOf(MEASURES),
  pieces: () => inkpurrPieces(MEASURES),
  picture: shippedPage("inkpurr-a"),
};
