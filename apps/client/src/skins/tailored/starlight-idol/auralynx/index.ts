import {
  dot,
  flat,
  group,
  line,
  path,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { lapels, onFront } from "../props/lapels";
import { softGlow } from "../props/soft-glow";
import { headband } from "../props/headband";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { TiltedRing } from "../../props/tilted-ring";
import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import { star } from "../../stars-stripes/props/star";

const INK = "#1c595c";
const NIGHT = fabric("silk", "#2f2a66", { light: "#8d86dc", deep: "#15102f" }),
  WHITE = fabric("cotton", "#f6fbff", { light: "#ffffff", deep: "#93b3c6" }),
  SATIN = fabric("silk", "#48409a", { light: "#b6aef5", deep: "#221c52" });
/** What the prism makes of white light. */
const LIGHT = ["#ff8fc8", "#fff08a", "#8ff0ff"];
const SILVER = "#e6f2fa";
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#e7f9f9", mid: "#bcedef", deep: "#7ec1c4", ink: INK },
};
const across = ({ x, y, half, dx, dy }: SpinePoint) => {
  const w = half + 4;
  return `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
};
const LONG = 0.72;
const { front, side, far } = ARM_POSES.auralynx;
/** The three bands go round one sleeve after another, above the white cuff. */
const sleeves = pairOfSleeves(
  {
    fabric: NIGHT,
    ink: INK,
    ease: [2.4, 2.8, 3],
    cuff: { fabric: WHITE, share: 0.12, line: SILVER },
    worn: (spots) =>
      LIGHT.map((color, i) => line(across(spots[5 + i]), color, 2.2)).join(""),
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A glass triangle on its loop, light going in white and coming out in color. */
const glassTriangle = (k: Kit) => {
  const glass = "M0 7L15 32H-15Z",
    hole = "M0 15.4L8 28.2H-8Z";
  return (
    line("M0 0L-1.6 5L0 8L1.6 5Z", INK, 3.4) +
    line("M0 0L-1.6 5L0 8L1.6 5Z", SILVER, 1.4) +
    k.form(
      `${glass}${hole}`,
      k.linear(
        "glass",
        [-12, 10, 13, 32],
        [
          [0, "#ffffff"],
          [0.32, "#d5f2ff"],
          [0.52, LIGHT[0]],
          [0.68, LIGHT[1]],
          [0.86, LIGHT[2]],
          [1, "#a8a0ff"],
        ],
      ),
      line("M-1.6 11L-12 29", "#ffffff", 1.6, 0.95),
      { extra: ' fill-rule="evenodd" stroke-linejoin="round"' },
    ) +
    line(hole, INK, 1.8)
  );
};
const triangle = (k: Kit) =>
  softGlow(k, { at: [0, 23], r: 18, color: "#e8fbff" }, glassTriangle(k));
const hung = hungFromPaw("triangle", PAW, triangle, {
  down: { at: [55, 141], wrist: [61, 131] },
  left: { at: [57, 142], wrist: [63, 133] },
  up: { at: [145, 141], wrist: [139, 131] },
});
const GOLD = fabric("silk", "#f2c14e", { light: "#fff3b8", deep: "#a8641a" });
const BAND: TiltedRing = {
  head: "auralynx",
  brow: 66,
  nape: 72,
  tall: 4.4,
  thick: 0.5,
};
const STAR =
  path(star(9.6, 0.5), GOLD.base, ' stroke-linejoin="round"') +
  flat(star(5, 0.5), GOLD.light);
/** A slim band of gold, one star over the brow: edge on from the side. */
const starBand = (k: Kit, dir: RedesignView) =>
  headband(k, dir, BAND, GOLD) +
  (dir === "left"
    ? edgeOn(bandFrontEnd(BAND), {
        shape: star(9.6, 0.5),
        wall: GOLD.deep,
        face: STAR,
        deep: 1.7,
        wide: 0.52,
      })
    : frontStar(dir));
const frontStar = (dir: RedesignView) =>
  standingRound(
    dir,
    BAND,
    dir === "up"
      ? []
      : [
          {
            art: group(STAR, "translate(0 -1)"),
            u: 0,
          },
        ],
    0,
  );
/** The beater, kept in the breast pocket. */
const beater =
  line("M0 5L5 -10", INK, 4) +
  line("M0 5L5 -10", SILVER, 2) +
  dot(5.2, -10.6, 2.9, 2.9, INK) +
  dot(5.2, -10.8, 1.9, 1.9, "#ffffff") +
  path("M-5 1H5V3.4H-5Z", SATIN.base, ' stroke-width="1.4"');
const shirtFront = (on: Drape, dir: RedesignView) => {
  const l = onFront(on, dir, -1),
    r = onFront(on, dir, 1),
    c = frontOf(dir);
  const { x, y } = on.spot(c, 118);
  const half = dir === "left" ? 0.72 : 1;
  return (
    flat(`M${l([0.44, 104])}L${l([0, 138])}L${r([0.44, 104])}Z`, WHITE.base) +
    seam(on.down(c, 138, 164), NIGHT, 1.4) +
    // A slim tie.
    path(
      `M${x - 3 * half} ${y - 3}H${x + 3 * half}L${x + 4 * half} ${y + 12}L${x} ${y + 17}L${x - 4 * half} ${y + 12}Z`,
      SATIN.base,
      ' stroke-width="1.5"',
    ) +
    [141.6]
      .map((v) => {
        const spot = on.spot(c, v);
        return (
          dot(spot.x, spot.y, 2.5, 2.5, INK) +
          dot(spot.x, spot.y, 1.6, 1.6, SILVER)
        );
      })
      .join("")
  );
};
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: NIGHT,
      ink: INK,
      backSeam: true,
      sewnOn: () =>
        LIGHT.map((color, i) =>
          line(on.level(146.6 + i * 3.1), color, 2.2),
        ).join("") + (dir === "up" ? "" : shirtFront(on, dir)),
    }) +
    lapels(k, dir, on, SATIN, [
      [0.44, 105],
      [0.02, 140],
      [0.5, 129],
      [0.76, 119.6],
      [0.62, 116],
      [0.74, 110],
      [0.64, 105],
    ]) +
    (dir === "down" ? sewn(beater, on.spot(0.64, 134)) : "")
  );
};

/**
 * Auralynx "Prism Soloist": a player of one clear note, in a midnight jacket
 * crossed by three bands of light, a triangle of prism glass in its paw.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [159, 163], longer: 4, from: 156.6, rides: 3.4 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NIGHT),
      ...holding(sleeves(view), hung(view)),
      body: { over: (k) => seat(k, dir, NIGHT) + jacket(k, dir) },
      flame: { keep: "", over: (k) => starBand(k, dir) },
    };
  },
};
