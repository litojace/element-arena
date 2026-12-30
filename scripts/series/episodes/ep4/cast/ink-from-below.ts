/** Shadopus from its own side of the ice: dark arms between us and the light,
 *  its pink eye, and one arm laid flat against the ice from below. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { css, hex } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import { drawEye, type Look } from "../../../props/ink-eye";
import type { Spot } from "../../ep2/kitchen-map";
import {
  bezier,
  evenly,
  tubePath,
  type Pt,
  type Tube,
} from "../../ep3/props/ink-tube";
import { DEEP, drawArms, inWater, sunk, type Pen } from "./ink-under-ice";

type Bow = readonly [Pt, Pt, Pt, Pt];
/** Thick where it comes from, round at its tip. */
const tapered = (spine: Pt[], root: number, tip: number): Tube => ({
  spine: evenly(spine),
  half: (k) =>
    (root + (tip - root) * k ** 0.8) *
    Math.sqrt(1 - Math.max(0, (k - 0.97) / 0.03) ** 2 * 0.9),
});
/** The first `share` of it. */
const along = (bow: Bow, share = 1) =>
  Array.from({ length: 60 }, (_, i) => bezier(...bow)((share * i) / 59));

/** From every side toward the window, two each: they stop at its rim. */
const ROUND_THE_WINDOW: readonly Bow[] = [
  [
    [-60, 330],
    [120, 300],
    [210, 380],
    [150, 500],
  ],
  [
    [-60, 1010],
    [90, 1000],
    [230, 960],
    [196, 850],
  ],
  [
    [330, -60],
    [320, 90],
    [430, 150],
    [500, 226],
  ],
  [
    [820, -60],
    [840, 110],
    [700, 130],
    [660, 230],
  ],
  [
    [1140, 380],
    [980, 300],
    [880, 360],
    [930, 480],
  ],
  [
    [1140, 960],
    [1000, 1010],
    [860, 970],
    [900, 850],
  ],
  [
    [250, 1990],
    [130, 1500],
    [380, 1240],
    [350, 1030],
  ],
  [
    [850, 1990],
    [960, 1520],
    [690, 1240],
    [736, 1030],
  ],
];
/** `come`: how far of their way, 0 to 1. */
export function drawArmsRound(c: Pen, come = 1) {
  if (come <= 0.02) return;
  const sheet = newCanvas(FRAME.width, FRAME.height);
  drawArms(
    sheet.c,
    ROUND_THE_WINDOW.map((bow) =>
      tapered(along(bow, come), 78, mix(40, 13, come)),
    ),
    7,
    0.3,
  );
  c.save();
  c.filter = "blur(2.5px)";
  c.drawImage(sheet.canvas, 0, 0);
  c.restore();
}
/** Its own light round it, then the eye itself, `r` half as wide. */
export function drawPinkEye(
  c: Pen,
  { x, y, r }: { x: number; y: number; r: number },
  look: Look,
) {
  c.save();
  const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.4);
  g.addColorStop(0, `rgba(255,107,208,${0.26 * Math.min(1, look.open)})`);
  g.addColorStop(1, "rgba(255,107,208,0)");
  c.fillStyle = g;
  c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  c.restore();
  drawEye(c, { x, y, eye: r, bark: 0, arms: [] }, look);
}

/** It comes up from the deep, `risen` of the way (0 to 1), and lies against the ice, its suckers to us, its
 *  tip right under `spot`. */
export const armAgainstIce = (spot: Spot, { risen = 1 } = {}) =>
  sunk((c, lens) => {
    const unit = inWater(lens, spot, [0, 0, 0]).size / RIG_TALL,
      seen = (across: number, toward: number, deep: number): Pt => {
        const { x, y } = inWater(lens, spot, [
          across - 34 * (1 - risen),
          toward + 26 * (1 - risen),
          deep - 62 * (1 - risen),
        ]);
        return [x, y];
      },
      tube = tapered(
        along([
          seen(-62, 84, -34),
          seen(-50, 52, -8),
          seen(-24, 20, -1),
          seen(6, 7, -1),
        ]),
        13 * unit,
        5 * unit,
      );
    drawArms(c, [tube], unit, 0);
    // Two rows of suckers, pressed flat on the ice.
    const { spine, half } = tube,
      last = spine.length - 1;
    c.save();
    c.clip(tubePath(tube));
    let since = 0;
    for (let i = 8; i < last - 3; i++) {
      const [x, y] = spine[i],
        [px, py] = spine[i - 1],
        long = Math.hypot(x - px, y - py) || 1,
        r = half(i / last);
      since += long;
      if (since < r * 0.82) continue;
      since = 0;
      for (const side of [-1, 1]) {
        const at: Pt = [
          x - ((y - py) / long) * r * 0.42 * side,
          y + ((x - px) / long) * r * 0.42 * side,
        ];
        for (const [share, color] of [
          [0.31, mixHex("#8d86c9", "#efe6ff", (i / last) ** 3)],
          [0.17, DEEP.skin],
        ] as const) {
          c.fillStyle = css(hex(color), 0.9);
          c.beginPath();
          c.ellipse(...at, r * share, r * share * 0.72, 0, 0, 7);
          c.fill();
        }
      }
    }
    c.restore();
  }, 1.8);
