import {
  dot,
  line,
  mirrored,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { roundFace, WRAITH_SLEEVE, wraithSleeves } from "../../wraith";
import { BRONZE } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { CANVAS, GHOST, INK } from "./cloth";

/** The bell's body: narrow at the neck, wide and heavy at its lip. */
const ROUND = {
  front: drape([
    [106, 78, 122, 4],
    [124, 70, 130, 5],
    [144, 63, 137, 6],
    [170, 54, 146, 7],
  ]),
  side: drape([
    [106, 81, 118, 4],
    [124, 75, 126, 5],
    [144, 69, 135, 6],
    [170, 61, 146, 7],
  ]),
};
const LIP = 163;
const bolt = ([x, y]: Pt, r = 2.4) =>
  dot(x, y, r, r, INK) + dot(x, y, r * 0.6, r * 0.6, BRONZE.light);
export const bell = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"];
  const lip = on.band(LIP - 6, LIP + 3);
  return (
    k.form(
      on.band(106, LIP),
      clothFill(k, "bell", CANVAS, [62, 116, 140, 160]),
      [-0.7, -0.36, 0, 0.36, 0.7]
        .map((u, i) =>
          fold(k, `b${i}`, on.down(u, 120, LIP), 8, CANVAS, { depth: 0.7 }),
        )
        .join("") + headShade(k, CANVAS, [110, 130]),
    ) +
    k.form(
      lip,
      clothFill(k, "lip", BRONZE, [58, 158, 144, 168]),
      line(on.level(LIP - 4), BRONZE.light, 1.5) +
        line(on.level(LIP + 1.4), BRONZE.deep, 2, 0.8),
    ) +
    [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84]
      .map((u) => {
        const { x, y } = on.spot(u, LIP - 1.4);
        return bolt([x, y]);
      })
      .join("") +
    neckRing(k, dir, BRONZE, INK)
  );
};
/** The bell's window: a bolted bronze ring round the dark in its hood. */
export const porthole = (dir: RedesignView) => {
  if (dir === "up") return "";
  const side = dir === "left" ? "side" : "front";
  const d = roundFace(side, 3.6);
  // Its own numbers, back from the path it draws.
  const [left, y, rx, ry] = d.match(/-?[\d.]+/g)!.map(Number);
  const bolts = Array.from({ length: 10 }, (_, i): Pt => {
    const a = ((i + 0.5) * Math.PI) / 5;
    return [left + rx + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
  return (
    line(d, INK, 11) +
    line(d, BRONZE.base, 7.8) +
    line(roundFace(side, 5.6), BRONZE.light, 1.4, 0.9) +
    line(roundFace(side, 1), BRONZE.deep, 1.6, 0.8) +
    bolts.map((at) => bolt(at, 2.1)).join("")
  );
};
const sleeve: Piece = (k) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", CANVAS, [114, 120, 150, 156]),
    line(
      "M124 128Q134 138 137 152M116 126Q124 136 128 150",
      CANVAS.deep,
      2,
      0.6,
    ) + headShade(k, CANVAS, [114, 132]),
  ) +
  k.form(
    WRAITH_SLEEVE.cuff,
    clothFill(k, "cuff", BRONZE, [126, 148, 153, 158]),
    line("M127 150Q140 154.6 151 147.6", BRONZE.light, 1.2),
  );
/** Of its own arms only the hands stay. */
const HAND = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
export const sleeves = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve);
  return view.dir === "left"
    ? { armR: { ...armR, keep: HAND.near } }
    : {
        armR: { ...armR, keep: HAND.right },
        armL: { ...armL, keep: HAND.left },
      };
};
/** In profile the far sleeve shows past the bell's front. */
export const farSleeve: Piece = (k) =>
  `<g transform="translate(8 0)">${mirrored(sleeve(k))}</g>`;
/** Its own crook holds up the bell's lamp: ghost light in a bronze cage. */
export const lamp = (k: Kit) =>
  `<g transform="translate(179 98)">${
    softLight(k, [0, 20, 28], GHOST) +
    line("M0 -3V7", INK, 4.6) +
    line("M0 -3V7", BRONZE.base, 2.4) +
    k.form(
      "M0 6Q12 6 12.4 19Q12.6 30 8 34H-8Q-12.6 30 -12.4 19Q-12 6 0 6Z",
      k.radial(
        "ghost",
        [-1, 20, 16],
        [
          [0, "#ffffff"],
          [0.45, "#c9ffdc"],
          [1, "#3fce86"],
        ],
      ),
      line("M-7.6 25Q-9 15 -3.6 11", "#ffffff", 1.8, 0.95),
    ) +
    line("M-5 8Q-8 20 -5 33M5 8Q8 20 5 33M-12 20H12", INK, 3.4) +
    line("M-5 8Q-8 20 -5 33M5 8Q8 20 5 33M-12 20H12", BRONZE.base, 1.5) +
    path("M-7 4H7L9 10H-9Z", BRONZE.base, ' stroke-width="1.8"') +
    path("M-9.6 32H9.6L8 38H-8Z", BRONZE.base, ' stroke-width="1.8"') +
    line("M-5 6H4M-7 34H6", BRONZE.light, 1.2)
  }</g>`;
