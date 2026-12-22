// Every piece on Tidelotl's page. The water round it (veil, foam, ripples,
// wake) is today's own, painted by boss-tidelotl-paint.ts.
import { tidelotlPieces } from "../../boss-tidelotl";
import { paintingDensity } from "../../boss-tidelotl-paint";
import type { PieceSpec } from "../kit/atlas";
import { softOval } from "../kit/shade";
import { stain, stained } from "../kit/stain";
import { mix } from "../kit/color";
import { VIEWS } from "../kit/view";
import { paintAglow } from "./aglow";
import { paintCheeks } from "./cheeks";
import { paintCrown } from "./crown";
import { paintDrop } from "./drop";
import { EYE_LOOKS, paintEyes } from "./eyes";
import { FROND_BOX, paintFrond } from "./gill";
import { paintDents } from "./gills";
import { paintBody, paintHead } from "./head";
import { HIP, LEG_BOX, paintLeg } from "./legs";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { ABYSS, LAGOON, type LotlLook } from "./palette";
import { PEARL_BOX, paintPearl } from "./pearl";
import { pearlLie } from "./place";
import { FURY, litHead } from "./temper";
import { LEAF_BOX, STALK_BOX, STALK_ROOT, paintLeaf, paintStalk } from "./tail";

/** Page pixels per unit: the face sharpest, what moves or lies in water less. */
const QUALITY = {
  head: 1.5,
  body: 1.15,
  eyes: 1.8,
  mouth: 1.6,
  pearl: 2,
  gill: 1.5,
  tail: 1.3,
  leg: 1.3,
};
const LINE = 1.9;
const HEAD_BOX: PieceSpec["box"] = [-108, -96, 108, 96];

const WATER = /^(veil|foam|lace|ripple|wake|swirl)/;
const water = (): PieceSpec[] =>
  tidelotlPieces()
    .filter((p) => WATER.test(p.name))
    .map(({ name, box, q, paint }) => ({
      name,
      box,
      q,
      paint(ctx) {
        paintingDensity(q);
        paint(ctx);
      },
    }));

export function tidelotlPiecesOf(look: LotlLook): PieceSpec[] {
  const m = look === "ascendant" ? ABYSS : LAGOON,
    outline = { color: m.line, width: LINE },
    coral = { color: mix(m.coral[0], m.coral[1], 0.55), width: 0.9 },
    pieces: PieceSpec[] = [];
  const add = (p: PieceSpec) => pieces.push(p);
  for (const { index: v } of VIEWS) {
    add({
      name: `head_${v}`,
      box: HEAD_BOX,
      q: QUALITY.head,
      outline,
      paint(c) {
        paintHead(c, v, m);
        paintDents(c, v, m);
        paintCheeks(c, v, m);
      },
    });
    add({
      name: `body_${v}`,
      box: [-88, -70, 88, 72],
      q: QUALITY.body,
      outline,
      paint: (c) => paintBody(c, v, m),
    });
    // The furious head carries its lights: one image, not two.
    add({
      name: litHead(v),
      box: HEAD_BOX,
      q: QUALITY.head,
      outline: { color: stained(m.line, FURY), width: LINE },
      paint(c) {
        paintHead(c, v, m);
        paintDents(c, v, m);
        stain(c, FURY);
        paintCheeks(c, v, m);
        paintAglow(c, v, m);
      },
    });
    if (look === "ascendant")
      for (const front of [false, true])
        add({
          name: `crown${front ? "F" : "B"}_${v}`,
          box: [-110, -130, 110, 30],
          q: QUALITY.head,
          under: front ? undefined : [`head_${v}`],
          paint: (c) => paintCrown(c, v, front, m),
        });
    if (v > 2) continue;
    for (const eyes of EYE_LOOKS)
      add({
        name: `eyes_${v}_${eyes}`,
        box: [-104, -50, 116, 46],
        q: QUALITY.eyes,
        paint: (c) => paintEyes(c, v, eyes, m),
      });
    for (const mouth of MOUTH_NAMES)
      add({
        name: `mouth_${v}_${mouth}`,
        box: [-90, -20, 112, 90],
        q: QUALITY.mouth,
        paint: (c) => paintMouth(c, v, mouth, m),
      });
    add({
      name: `pearl_${v}`,
      box: PEARL_BOX,
      q: QUALITY.pearl,
      outline: { color: m.coral[0], width: 1.1 },
      paint: (c) => paintPearl(c, pearlLie(v), m),
    });
  }
  for (const i of [0, 1, 2] as const)
    for (const hot of [false, true])
      add({
        name: `gill_${i}${hot ? "_hot" : ""}`,
        box: FROND_BOX,
        q: QUALITY.gill,
        outline: { ...coral, width: 0.6 },
        paint: (c) => paintFrond(c, i, hot, m),
      });
  add({
    name: "stalk",
    box: STALK_BOX,
    q: QUALITY.tail,
    outline,
    fades: [STALK_ROOT],
    paint: (c) => paintStalk(c, m),
  });
  add({
    name: "leaf",
    box: LEAF_BOX,
    q: QUALITY.tail,
    outline: coral,
    paint: (c) => paintLeaf(c, m),
  });
  for (const side of [false, true])
    add({
      name: side ? "legSide" : "leg",
      box: LEG_BOX,
      q: QUALITY.leg,
      outline,
      paint: (c) => paintLeg(c, side, m),
      // Its hip is one with the belly.
      fades: [HIP],
    });
  add({
    name: "drop",
    box: [-9, -12, 9, 11],
    q: 1.5,
    paint: (c) => paintDrop(c, m),
  });
  // On the sand it casts a shade; in the water, the water darkens under it.
  return [
    ...pieces,
    softOval("shadow", "#021e28", 120, 48, 0.8, 0.7),
    softOval("deep", "#052f43", 120, 48, 0.8, 0.95),
    ...water(),
  ];
}
