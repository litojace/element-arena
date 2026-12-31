// Every piece on the twins' page. The glow round them and the dizzy stars are
// today's own (boss-vector-twins.ts).
import { twinsPieces as todaysPieces } from "../../boss-vector-twins";
import type { PieceSpec } from "../kit/atlas";
import { shadePiece } from "../kit/shade";
import { BELL_BOX, paintBell, paintFrill } from "./bell";
import {
  EYES_BOX,
  EYES_NAMES,
  MOUTH_BOX,
  MOUTH_NAMES,
  paintEyes,
  paintMouth,
} from "./face";
import { GOLD_LINE, paintRim, RIM_BOX, spunGold } from "./gilt";
import { jelly, KNOT_BOX, paintKnot, TUFTS } from "./knot";
import { COLORS, MOODS } from "./palette";
import { TWIN_VIEWS, type Pre } from "./shape";
import { CHAPTERS } from "./temper";
import { REACHES, halvesOf, TENT_BOX, paintTentacle, seamOf } from "./tentacle";
import { ARC_BOX, ARCS, VEINS, VEINS_BOX, paintArc, paintVeins } from "./veins";

/** Page pixels per unit: the face sharpest, the glows least. */
const QUALITY = {
  bell: 1.55,
  knot: 1.5,
  tentacle: 1.4,
  face: 1.9,
  veins: 1.05,
  arc: 1.2,
  gilt: 1.05,
  glow: 0.8,
  star: 2,
};
const TODAYS: Record<string, number> = {
  fz_glow: QUALITY.glow,
  ck_glow: QUALITY.glow,
  star: QUALITY.star,
};

/** Each cloud its chapters show, once. */
const KNOTS = CHAPTERS.filter(
  ({ tuft, mood }, i) =>
    CHAPTERS.findIndex((c) => c.tuft === tuft && c.mood === mood) === i,
);

export function twinPieces(): PieceSpec[] {
  return [
    ...twinPiecesOf("fz"),
    ...twinPiecesOf("ck"),
    shadePiece("#0e1a30"),
    ...todays(),
  ];
}
function twinPiecesOf(pre: Pre): PieceSpec[] {
  const pieces: PieceSpec[] = [],
    add = (p: PieceSpec) => pieces.push({ ...p, name: `${pre}_${p.name}` }),
    views = TWIN_VIEWS.map((v) => v.index),
    { line } = COLORS[pre];
  for (const mood of MOODS) {
    const outline = { color: line[mood], width: 0.9, hollow: true };
    add({
      name: `bell_${mood}`,
      box: BELL_BOX,
      q: QUALITY.bell,
      outline,
      paint: (c) => paintBell(c, pre, mood),
    });
    add({
      name: `frill_${mood}`,
      box: BELL_BOX,
      q: QUALITY.bell,
      outline,
      // Its top is up in the bell: no edge to see through the jelly.
      fades: [-20, -10, 0, 10, 20].map((x) => ({ x, y: 8, r: 13 })),
      paint: (c) => paintFrill(c, pre, mood),
    });
    for (const reach of REACHES)
      for (const half of halvesOf(reach)) {
        const seam = seamOf(pre, reach, half);
        add({
          name: `tent_${reach}_${half}_${mood}`,
          box: TENT_BOX,
          q: QUALITY.tentacle,
          outline,
          fades: seam && [seam],
          paint: (c) => paintTentacle(c, pre, reach, half, mood),
        });
      }
  }
  add({
    name: "rim",
    box: RIM_BOX,
    q: QUALITY.gilt,
    paint: (c) => paintRim(c, pre),
  });
  for (const v of views) {
    for (const { tuft, mood } of KNOTS)
      add({
        name: `knot_${v}_${tuft}_${mood}`,
        box: KNOT_BOX,
        q: QUALITY.knot,
        outline: { color: line[mood], width: 0.9, hollow: true },
        paint: (c) =>
          paintKnot(c, pre, v, tuft, jelly(COLORS[pre].glass[mood])),
      });
    for (const tuft of TUFTS)
      add({
        name: `knot_${v}_${tuft}_gilt`,
        box: KNOT_BOX,
        q: QUALITY.gilt,
        outline: { color: GOLD_LINE, width: 0.9 },
        paint: (c) => paintKnot(c, pre, v, tuft, spunGold),
      });
    for (const eyes of EYES_NAMES)
      add({
        name: `eyes_${v}_${eyes}`,
        box: EYES_BOX,
        q: QUALITY.face,
        paint: (c) => paintEyes(c, pre, v, eyes),
      });
    for (const mouth of MOUTH_NAMES)
      add({
        name: `mouth_${v}_${mouth}`,
        box: MOUTH_BOX,
        q: QUALITY.face,
        paint: (c) => paintMouth(c, pre, v, mouth),
      });
  }
  for (const n of VEINS)
    add({
      name: `veins_${n}`,
      box: VEINS_BOX,
      q: QUALITY.veins,
      paint: (c) => paintVeins(c, pre, n),
    });
  for (const n of ARCS)
    add({
      name: `arc_${n}`,
      box: ARC_BOX,
      q: QUALITY.arc,
      paint: (c) => paintArc(c, pre, n),
    });
  return pieces;
}
/** Today's pieces stand on their own corner: moved so (0, 0) is their place. */
export const todays = (): PieceSpec[] =>
  todaysPieces(1)
    .filter((p) => p.name in TODAYS)
    .map(({ name, w, h, ox, oy, draw }) => ({
      name,
      box: [-ox * w, -oy * h, (1 - ox) * w, (1 - oy) * h],
      q: TODAYS[name],
      paint(c) {
        c.translate(-ox * w, -oy * h);
        draw(c, 1);
      },
    }));
