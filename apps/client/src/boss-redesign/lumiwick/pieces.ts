// Every piece on Lumiwick's page. Its glows and dizzy stars are today's own
// (boss-lumiwick-paint.ts).
import { lumiwickPieces as todaysPieces } from "../../boss-lumiwick-paint";
import { ARM_POSE_NAMES } from "../../boss-lumiwick-shape";
import type { PieceSpec } from "../kit/atlas";
import { shadePiece } from "../kit/shade";
import { CRUMPLE_BOX, paintCrumple } from "./crumple";
import {
  EXPR_NAMES,
  EYES_BOX,
  MOUTH_BOX,
  MOUTH_NAMES,
  paintEyes,
  paintMouth,
} from "./face";
import { EMBER_BOX, FLAMES, FLAME_BOX, paintEmber, paintFlame } from "./flame";
import { paintGilt } from "./gilt";
import { HEART_BOX, paintHeart } from "./heart";
import { LANTERN_BOX, paintLantern } from "./lantern";
import { LANTERN as m } from "./palette";
import { MOODS } from "./paper";
import { RIBBON_BOX, paintRibbon, seamOf, type Half } from "./ribbon";
import { LANTERN_VIEWS } from "./shape";
import { SIDES } from "./skeleton";
import { TASSEL_BOX, paintTassel } from "./tassel";

/** Page pixels per unit: the face sharpest, the soft and the lightless less. */
const QUALITY = {
  lantern: 1.15,
  dim: 0.8,
  gilt: 0.95,
  ribbon: 1,
  eyes: 1.65,
  mouth: 1.9,
  small: 1.5,
  flame: 1,
};
const TODAYS = ["halo", "heat", "star"];
const outline = { color: m.line, width: 1.7 },
  fine = { ...outline, width: 1.3 };

export function lumiwickPieces(): PieceSpec[] {
  const pieces: PieceSpec[] = [];
  const add = (p: PieceSpec) => pieces.push(p);
  for (const { index: v } of LANTERN_VIEWS) {
    for (const mood of MOODS)
      add({
        name: `body_${v}_${mood}`,
        box: LANTERN_BOX,
        q: mood === "dim" ? QUALITY.dim : QUALITY.lantern,
        outline: mood === "dim" ? { ...outline, color: m.dimLine } : outline,
        paint: (c) => paintLantern(c, v, mood, m),
      });
    add({
      name: `gilt_${v}`,
      box: LANTERN_BOX,
      q: QUALITY.gilt,
      outline: { ...outline, width: 0.8 },
      paint: (c) => paintGilt(c, v, m),
    });
    for (const side of SIDES) {
      // From the front and the back its right one is the left one mirrored.
      if ((v === 0 || v === 4) && side === "R") continue;
      for (const pose of ARM_POSE_NAMES)
        for (const half of ["root", "tail"] as Half[])
          add({
            name: `arm_${v}_${side}_${pose}_${half}`,
            box: RIBBON_BOX,
            q: QUALITY.ribbon,
            outline: fine,
            fades: [seamOf(v, pose, side, half)],
            paint: (c) => paintRibbon(c, v, side, pose, half, m),
          });
    }
    if (v > 2) continue;
    for (const eyes of EXPR_NAMES)
      add({
        name: `eyes_${v}_${eyes}`,
        box: EYES_BOX,
        q: QUALITY.eyes,
        paint: (c) => paintEyes(c, v, eyes, m),
      });
    for (const mouth of MOUTH_NAMES)
      add({
        name: `mouth_${v}_${mouth}`,
        box: MOUTH_BOX,
        q: QUALITY.mouth,
        paint: (c) => paintMouth(c, v, mouth, m),
      });
  }
  for (const n of FLAMES)
    add({
      name: `flame_${n}`,
      box: FLAME_BOX,
      q: QUALITY.flame,
      paint: (c) => paintFlame(c, n, m),
    });
  add({
    name: "ember",
    box: EMBER_BOX,
    q: QUALITY.small,
    paint: (c) => paintEmber(c, m),
  });
  add({
    name: "heart",
    box: HEART_BOX,
    q: QUALITY.eyes,
    paint: (c) => paintHeart(c, m),
  });
  for (const gilded of [false, true])
    add({
      name: gilded ? "tassel_gilt" : "tassel",
      box: TASSEL_BOX,
      q: QUALITY.small,
      outline: fine,
      paint: (c) => paintTassel(c, m, gilded),
    });
  add({
    name: "crumple",
    box: CRUMPLE_BOX,
    q: QUALITY.lantern,
    outline: { ...outline, color: m.dimLine },
    paint: (c) => paintCrumple(c, m),
  });
  return [...pieces, shadePiece("#10192a"), ...todays()];
}
const todays = (): PieceSpec[] =>
  todaysPieces()
    .filter((p) => TODAYS.includes(p.name))
    .map(({ name, box, q, paint }) => ({ name, box, q, paint, whole: true }));
