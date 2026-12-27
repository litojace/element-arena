// Every piece on Snoozaku's page. Its notes, bubbles, snores, dizzy stars
// and glows are today's own (boss-snoozaku-art.ts).
import { pieceSpecs } from "../../boss-snoozaku-art";
import type { PieceSpec } from "../kit/atlas";
import { shadePiece } from "../kit/shade";
import { VIEWS } from "../kit/view";
import { BODY_BOX, HEAD_BOX, paintBody, paintHead } from "./body";
import { BRISTLE_BOX, paintBristle } from "./bristle";
import { CAP_BOX, POM_BOX, paintCap, paintPom } from "./cap";
import { CLOUD_BOX, paintCloud, paintSpark, paintStorm } from "./clouds";
import { EAR_BOX, earAt, paintEar, type Side } from "./ears";
import { EYE_LOOKS, paintEyes } from "./eyes";
import { CAP, CLAWS, inGold, POMPOM } from "./gilt";
import { HEART_BOX, paintHeart } from "./heart";
import { HIP, LEG_BOX, paintLeg } from "./legs";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { DREAM as m, type Materials } from "./palette";
import { PAWS_BOX, paintPaws } from "./paws";
import { paintStars } from "./stars";
import { TAIL_BOX, paintTail } from "./tail";
import { TRUNK_BOX, TRUNK_POSES, paintTrunk, trunkRoot } from "./trunk";

/** Page pixels per unit: the face sharpest, the soft and the far less. */
const QUALITY = {
  head: 1.35,
  body: 1.1,
  leg: 1.15,
  eyes: 1.7,
  mouth: 1.5,
  trunk: 1.4,
  cap: 1.3,
  small: 1.4,
  stars: 0.9,
  bristle: 0.9,
  cloud: 1.1,
};
const LINE = 1.7;
const TODAYS = /^(note|bubble|zz|star_|glow_)/;
const outline = { color: m.line, width: LINE };

export function snoozakuPieces(): PieceSpec[] {
  const pieces: PieceSpec[] = [];
  const add = (p: PieceSpec) => pieces.push(p);
  /** A piece it wears: its own, and a gilded one's in its place. */
  const wear = (
    gold: Materials,
    piece: (materials: Materials) => PieceSpec,
  ) => {
    const worn = piece(gold);
    pieces.push(piece(m), { ...worn, name: inGold(worn.name) });
  };
  for (const { index: v } of VIEWS) {
    add({
      name: `body_${v}`,
      box: BODY_BOX,
      q: QUALITY.body,
      outline,
      paint: (c) => paintBody(c, v, m),
    });
    for (const far of [false, true])
      wear(CLAWS, (materials) => ({
        name: `leg_${v}_${far ? 1 : 0}`,
        box: LEG_BOX,
        q: QUALITY.leg,
        outline,
        fades: far ? undefined : [HIP],
        paint: (c) => paintLeg(c, v, far, materials),
      }));
    wear(CLAWS, (materials) => ({
      name: `paws_${v}`,
      box: PAWS_BOX,
      q: QUALITY.leg,
      outline,
      paint: (c) => paintPaws(c, v, materials),
    }));
    for (const phase of [2, 3] as const)
      add({
        name: `stars_${v}_${phase}`,
        box: BODY_BOX,
        q: QUALITY.stars,
        paint: (c) => paintStars(c, v, phase, m),
      });
    for (const phase of [2, 3] as const)
      add({
        name: `bristle_${v}_${phase}`,
        box: BRISTLE_BOX,
        q: QUALITY.bristle,
        outline: { ...outline, width: 1.2 },
        // The body hides their roots.
        under: [`body_${v}`],
        paint: (c) => paintBristle(c, v, phase, m),
      });
    add({
      name: `head_${v}`,
      box: HEAD_BOX,
      q: QUALITY.head,
      outline,
      paint: (c) => paintHead(c, v, m),
    });
    wear(CAP, (materials) => ({
      name: `cap_${v}`,
      box: CAP_BOX,
      q: QUALITY.cap,
      outline,
      paint: (c) => paintCap(c, v, materials),
    }));
    for (const side of [1, -1] as Side[])
      if (earAt(v, side))
        add({
          name: `ear_${v}_${side === 1 ? "L" : "R"}`,
          box: EAR_BOX,
          q: QUALITY.small,
          outline: { ...outline, width: 1.3 },
          paint: (c) => paintEar(c, v, side, m),
        });
    if (v > 2) continue;
    for (const eyes of EYE_LOOKS)
      add({
        name: `eyes_${v}_${eyes}`,
        box: HEAD_BOX,
        q: QUALITY.eyes,
        paint: (c) => paintEyes(c, v, eyes, m),
      });
    for (const mouth of MOUTH_NAMES)
      add({
        name: `mouth_${v}_${mouth}`,
        box: HEAD_BOX,
        q: QUALITY.mouth,
        paint: (c) => paintMouth(c, v, mouth, m),
      });
    for (const pose of TRUNK_POSES)
      add({
        name: `trunk_${v}_${pose}`,
        box: TRUNK_BOX,
        q: QUALITY.trunk,
        outline: { ...outline, width: 1.3 },
        fades: [trunkRoot(v)],
        paint: (c) => paintTrunk(c, v, pose, m),
      });
  }
  add({
    name: "tail",
    box: TAIL_BOX,
    q: QUALITY.small,
    outline: { ...outline, width: 1.2 },
    paint: (c) => paintTail(c, m),
  });
  wear(POMPOM, (materials) => ({
    name: "pom",
    box: POM_BOX,
    q: QUALITY.small,
    outline: { color: materials.wool[0], width: 1 },
    paint: (c) => paintPom(c, materials),
  }));
  add({
    name: "heart",
    box: HEART_BOX,
    q: 1.6,
    paint: (c) => paintHeart(c, m),
  });
  for (const i of [0, 1]) {
    add({
      name: `cloud_${i}`,
      box: CLOUD_BOX,
      q: QUALITY.cloud,
      paint: (c) => paintCloud(c, i, m),
    });
    add({
      name: `storm_${i}`,
      box: CLOUD_BOX,
      q: QUALITY.cloud,
      paint: (c) => paintStorm(c, i, m),
    });
  }
  add({
    name: "spark",
    box: CLOUD_BOX,
    q: QUALITY.cloud,
    paint: (c) => paintSpark(c, m),
  });
  return [...pieces, shadePiece("#08102a"), ...todays()];
}
const todays = (): PieceSpec[] =>
  pieceSpecs()
    .filter((p) => TODAYS.test(p.name))
    .map(({ name, box, q, draw, opt }) => ({
      name,
      box: box as PieceSpec["box"],
      q,
      paint: (c) => draw(c, opt.k ?? {}),
    }));
