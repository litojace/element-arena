// Every piece on the plug and the socket's page. The glow round them and the
// dizzy stars are version 1's own (boss-vector-twins.ts).
import type { PieceSpec } from "../kit/atlas";
import { shadePiece } from "../kit/shade";
import { todays } from "../twins/pieces";
import type { Pre } from "../twins/shape";
import { ARC_BOX, ARCS, paintArc } from "../twins/veins";
import { paintBell, paintTrim, paintVeins, VEINS } from "./bell";
import { paintCap, paintCollar } from "./cap";
import { CORD_BOX, HALVES, paintCord, seamOf } from "./cord";
import { REACHES, type CordLook } from "./cords/along";
import {
  EYES_BOX,
  EYES_NAMES,
  MOUTH_BOX,
  MOUTH_NAMES,
  paintEyes,
  paintTwinMouth,
} from "./face";
import { GOLD_LINE, INKS, MOODS, type Mood } from "./palette";
import { capMoodOf, capPiece } from "./parts";
import { CAP_VIEWS, FACE_VIEWS, SIZE } from "./shape";
import { HEART_BOX, paintHeart, paintZap, ZAP_BOX, ZAP_SHAPES } from "./spark";

/** Page pixels per unit: the faces sharpest, the light in the jelly least. */
const QUALITY = {
  bell: 1.5,
  cap: 1.5,
  cord: 1.45,
  face: 1.9,
  veins: 1,
  arc: 1.2,
  gilt: 1.2,
  spark: 1.7,
};
/** The shared pen, in the sheet's units. */
const PEN = 2.1 * SIZE;
const BELL_BOX: PieceSpec["box"] = [-50, -46, 50, 46],
  CAP_BOX: PieceSpec["box"] = [-46, -78, 46, 0];

/** The pieces a twin's limbs are painted as, in a temper. */
export type LimbsPainted = (
  pre: Pre,
  mood: Mood,
) => Pick<PieceSpec, "name" | "box" | "fades" | "paint">[];
/** Four cords, each in two halves. */
export const inHalves =
  (cord: CordLook): LimbsPainted =>
  (pre, mood) =>
    REACHES.flatMap((reach) =>
      HALVES.map((half) => ({
        name: `tent_${reach}_${half}_${mood}`,
        box: CORD_BOX,
        fades: [seamOf(pre, reach, half, cord.thick)],
        paint: (c) => paintCord(c, cord, pre, reach, half, mood),
      })),
    );
export const plugPieces = (limbs: LimbsPainted): PieceSpec[] => [
  ...piecesOf("fz", limbs),
  ...piecesOf("ck", limbs),
  ...ZAP_SHAPES.map((n) => ({
    name: `fz_zap_${n}`,
    box: ZAP_BOX,
    q: QUALITY.spark,
    paint: (c: Parameters<PieceSpec["paint"]>[0]) => paintZap(c, n),
  })),
  ...[false, true].map((gilt) => ({
    name: `fz_collar${gilt ? "_gilt" : ""}`,
    box: CAP_BOX,
    q: QUALITY.cap,
    outline: { color: gilt ? GOLD_LINE : INKS.fz.line.calm, width: PEN },
    paint: (c: Parameters<PieceSpec["paint"]>[0]) => paintCollar(c, gilt),
  })),
  shadePiece("#0e1a30"),
  ...todays(),
];
function piecesOf(pre: Pre, limbs: LimbsPainted): PieceSpec[] {
  const pieces: PieceSpec[] = [],
    add = (p: PieceSpec) => pieces.push({ ...p, name: `${pre}_${p.name}` }),
    { line } = INKS[pre];
  for (const mood of MOODS) {
    const outline = { color: line[mood], width: PEN };
    add({
      name: `bell_${mood}`,
      box: BELL_BOX,
      q: QUALITY.bell,
      outline,
      paint: (c) => paintBell(c, pre, mood),
    });
    for (const limb of limbs(pre, mood))
      add({ q: QUALITY.cord, outline, ...limb });
  }
  add({
    name: "rim",
    box: BELL_BOX,
    q: QUALITY.gilt,
    paint: (c) => paintTrim(c, pre),
  });
  add({
    name: "heart",
    box: HEART_BOX,
    q: QUALITY.spark,
    outline: { color: line.calm, width: PEN },
    paint: (c) => paintHeart(c, pre),
  });
  CAP_VIEWS[pre].forEach((_, v) => {
    for (const gilt of [false, true])
      for (const mood of MOODS) {
        const own = capMoodOf(pre, MOODS.indexOf(mood) + 1);
        // Drawn once for the chapters that share it.
        if (own !== mood || capPiece(v, mood) !== `cap_${v}_${mood}`) continue;
        add({
          name: capPiece(v, mood, gilt),
          box: CAP_BOX,
          q: QUALITY.cap,
          outline: { color: gilt ? GOLD_LINE : line.calm, width: PEN },
          paint: (c) => paintCap[pre](c, v, mood, gilt),
        });
      }
  });
  FACE_VIEWS.forEach((_, v) => {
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
        paint: (c) => paintTwinMouth(c, pre, v, mouth),
      });
  });
  for (const n of VEINS)
    add({
      name: `veins_${n}`,
      box: BELL_BOX,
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
