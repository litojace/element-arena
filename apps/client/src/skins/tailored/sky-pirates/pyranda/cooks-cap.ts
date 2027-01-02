import { clothFront, edgeOn, onEdge, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { capPlaces, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { CANVAS, GREEN, INK, JEWEL, PAPRIKA } from "./cloth";

const CAP: CloseCap = {
  head: "pyranda",
  cloth: CANVAS,
  brow: 63,
  nape: 67,
  top: 33,
  past: 2,
};
/** The puffed crown, gathered into the band: its outline, and its pleats. */
interface Puff {
  outline: string;
  pleats: string;
}
const FRONT: Puff = {
  outline:
    "M63 57Q50 46 55 34Q57 23 69 22Q75 12 88 13Q100 7 112 13Q125 12 131 22Q143 23 145 34Q149 45 137 57Q100 64 63 57Z",
  pleats:
    "M72 53Q64 44 66 32M86 55Q80 42 82 28M100 56Q99 44 100 32M114 55Q120 42 118 28M128 53Q136 44 134 32",
};
const PUFF: Record<RedesignView, Puff> = {
  down: FRONT,
  left: {
    outline:
      "M63 55Q50 43 57 31Q60 20 75 19Q84 9 102 11Q121 8 130 19Q145 21 148 35Q152 48 139 62Q100 62 63 55Z",
    pleats:
      "M72 52Q66 42 70 31M86 54Q82 42 86 28M101 55Q101 43 104 30M116 56Q122 44 121 30M130 58Q139 48 137 35",
  },
  up: FRONT,
};
/** A cook's cap: canvas puffed over a spice-red band. */
const cap = (k: Kit, dir: RedesignView) => {
  const { outline, pleats } = PUFF[dir],
    round = (up: number) =>
      smooth(
        capPlaces(dir, CAP).edge.map(([x, y]) => [x, y - up]),
        false,
      );
  return `<g data-hat="worn">${
    k.form(
      outline,
      clothFill(k, "puff", CANVAS, [56, 14, 144, 56]),
      line(round(12), CANVAS.deep, 9, 0.4) +
        group(line(pleats, CANVAS.light, 2.6, 0.9), "translate(-2.4 0)") +
        line(pleats, CANVAS.deep, 1.9, 0.85),
    ) +
    line(round(4), INK, 15) +
    line(round(4), PAPRIKA.base, 11) +
    line(round(7.4), PAPRIKA.light, 1.7, 0.85) +
    line(round(0.4), PAPRIKA.deep, 2, 0.7)
  }</g>`;
};
/** A peacock's feather out of the jewel, its eye at the end. */
const feather = (k: Kit) =>
  line("M0 0Q3 -14 1 -26", INK, 4.6) +
  line("M0 0Q3 -14 1 -26", GREEN.light, 2) +
  k.form(
    "M1 -20Q-4 -22 -8 -28Q-11 -37 -5 -43Q0 -48 6 -43Q12 -37 9 -28Q6 -22 1 -20Z",
    clothFill(k, "eye", GREEN, [-9, -44, 10, -22]),
    line(
      "M-7 -30L-3 -31M-7.6 -36L-4 -35M9 -30L5 -31M9.6 -36L6 -35M-3 -25L-1 -28M5 -25L3 -28",
      GREEN.light,
      1.2,
      0.8,
    ),
  ) +
  dot(0.8, -34, 5.4, 6, "#f0b53a") +
  dot(0.8, -33.6, 3.9, 4.4, "#25a7a0") +
  dot(0.8, -33, 2.3, 2.7, "#23307e") +
  dot(0, -34.4, 0.8, 0.8, "#ffffff");
const jewel =
  dot(0, 0, 8.4, 8.4, INK) +
  dot(0, 0, 6.9, 6.9, GOLD.mid) +
  line("M-5 -2.4A5.6 5.6 0 0 1 0 -5.8", GOLD.lit, 1.4) +
  path("M0 -4.6L4.4 0L0 4.6L-4.4 0Z", JEWEL.mid, ' stroke-width="1.5"') +
  flat("M0 -3.4L-3.2 0H0Z", JEWEL.lit, 0.9);
/** Pinned in front: from behind the cap hides it. */
const PIN = "translate(100 56) scale(.98)";
/** In profile, both at the front end of the band. */
const pinnedAside = (k: Kit) => {
  const place = clothFront(capPlaces("left", CAP).round, 57);
  return (
    onEdge({ ...place, turn: 4 }, group(feather(k), "scale(.56 .98)")) +
    edgeOn(place, {
      shape: roundShape(7.6),
      wall: GOLD.deep,
      face: jewel,
      deep: 2.4,
      wide: 0.5,
    })
  );
};
export const cooksCap = (k: Kit, dir: RedesignView) =>
  cap(k, dir) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? pinnedAside(k)
      : group(feather(k), PIN) + group(jewel, PIN));
