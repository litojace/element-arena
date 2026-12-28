// Every piece on Prismell's page. Its glows, twinkles, rays and dizzy stars
// are today's own (boss-prismell-paint.ts).
import { prismellPieceSpecs } from "../../boss-prismell-paint";
import type { PieceSpec } from "../kit/atlas";
import { VIEWS } from "../kit/view";
import {
  BODY_BOX,
  GROUND_BOX,
  HEAD_BOX,
  paintBody,
  paintHead,
  paintNear,
  paintShade,
} from "./body";
import { CREST_BOX, paintCrest } from "./crest";
import { EYE_LOOKS, paintEyes } from "./eyes";
import { FEELER_BOX, FEELER_ROOT, paintFeeler } from "./feeler";
import { HEART_BOX, paintHeart, paintShield } from "./heart";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { OPAL as m } from "./palette";
import { SHELL_BOX, paintSeams, paintShell } from "./shell";

/** Page pixels per unit: the face sharpest, the soft and the lightless less. */
const QUALITY = {
  head: 1.4,
  body: 1.05,
  shell: 1.2,
  seams: 0.8,
  crest: 0.95,
  eyes: 2,
  mouth: 1.9,
  small: 1.7,
  dim: 0.7,
  ground: 0.5,
};
const LINE = 1.7;
const TODAYS = ["glow", "sparkle", "ray", "star"];
const outline = { color: m.line, width: LINE };

export function prismellPieces(): PieceSpec[] {
  const pieces: PieceSpec[] = [];
  const add = (p: PieceSpec) => pieces.push(p);
  for (const { index: v } of VIEWS) {
    add({
      name: `ground_${v}`,
      box: GROUND_BOX,
      q: QUALITY.ground,
      // The floor shows through it, and a line where two cells met.
      whole: true,
      paint: (c) => paintShade(c, v, m),
    });
    for (const dim of [false, true]) {
      add({
        name: `body${dim ? "D" : ""}_${v}`,
        box: BODY_BOX,
        q: dim ? QUALITY.dim : QUALITY.body,
        outline,
        paint: (c) => paintBody(c, v, dim, m),
      });
      add({
        name: `head${dim ? "D" : ""}_${v}`,
        box: HEAD_BOX,
        q: dim ? QUALITY.dim : QUALITY.head,
        outline,
        paint: (c) => paintHead(c, v, dim, m),
      });
    }
    add({
      name: `${v < 3 ? "neck" : "tail"}_${v}`,
      box: BODY_BOX,
      q: QUALITY.body,
      paint: (c) => paintNear(c, v, m),
    });
    for (const mood of ["calm", "blazing", "gilded"] as const)
      add({
        name: `shell_${v}_${mood}`,
        box: SHELL_BOX,
        q: QUALITY.shell,
        outline,
        paint: (c) => paintShell(c, v, mood, m),
      });
    for (const [name, mood] of [
      ["shellD", "dim"],
      ["clear", "clear"],
    ] as const)
      add({
        name: `${name}_${v}`,
        box: SHELL_BOX,
        q: QUALITY.dim,
        outline,
        paint: (c) => paintShell(c, v, mood, m),
      });
    add({
      name: `seams_${v}`,
      box: SHELL_BOX,
      q: QUALITY.seams,
      paint: (c) => paintSeams(c, v, m),
    });
    add({
      name: `crest_${v}`,
      box: CREST_BOX,
      q: QUALITY.crest,
      outline: { ...outline, width: 1.2 },
      // Both turn and grow round the shell's middle: what it hides stays hidden.
      under: [`shell_${v}_calm`],
      paint: (c) => paintCrest(c, v, m),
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
  }
  for (const dim of [false, true])
    add({
      name: dim ? "antD" : "ant",
      box: FEELER_BOX,
      q: QUALITY.small,
      outline: { ...outline, width: 1.2 },
      fades: [FEELER_ROOT],
      paint: (c) => paintFeeler(c, dim, m),
    });
  for (const open of [false, true])
    add({
      name: open ? "heart_open" : "heart_shut",
      box: HEART_BOX,
      q: QUALITY.eyes,
      paint(c) {
        paintHeart(c, open, m);
        // Shut, it is always behind its shield: one image, not two.
        if (!open) paintShield(c, m);
      },
    });
  return [...pieces, ...todaysLights()];
}
/** Its glow, twinkle, ray and dizzy star, for any design of it. */
export const todaysLights = (): PieceSpec[] =>
  prismellPieceSpecs()
    .filter((p) => TODAYS.includes(p.name))
    .map(({ name, box, q, draw, k }) => ({
      name,
      box: box as PieceSpec["box"],
      q,
      paint: (c) => draw(c, k),
    }));
