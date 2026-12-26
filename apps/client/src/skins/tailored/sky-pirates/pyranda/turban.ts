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
import { GREEN, INK, JEWEL, SAFFRON } from "./cloth";

const CAP: CloseCap = {
  head: "pyranda",
  cloth: SAFFRON,
  brow: 63,
  nape: 67,
  top: 33,
  past: 4,
};
/**
 * The wound cloth: its outline in soft bulges, where each turn of it goes
 * round, and the turns themselves, fanning out from where the jewel holds them.
 */
interface Wound {
  outline: string;
  turns: readonly string[];
}
const FRONT: Wound = {
  outline:
    "M56.8 57Q49.6 49.3 57.7 42.4Q57.7 33.8 68.5 32.1Q73.9 24.3 85.6 24.3Q92.8 19.2 100 20Q107.2 19.2 114.4 24.3Q126.1 24.3 131.5 32.1Q142.3 33.8 142.3 42.4Q150.4 49.3 143.2 57Q100 65.6 56.8 57Z",
  turns: [
    "M100 55.3Q80.2 39.8 57.7 42.4",
    "M100 51.8Q87.4 32.9 68.5 32.1",
    "M100 48.4Q94.6 31.2 85.6 24.3",
    "M100 55.3Q119.8 39.8 142.3 42.4",
    "M100 51.8Q112.6 32.9 131.5 32.1",
    "M100 48.4Q105.4 31.2 114.4 24.3",
  ],
};
const SIDE: Wound = {
  outline:
    "M55.9 55.3Q50.5 47.5 59.5 41.5Q60.4 32.1 73 30.3Q82 20.9 99.1 20.9Q118 20 127 29.5Q139.6 32.1 139.6 42.4Q148.6 51 142.3 63Q96.4 63.9 55.9 55.3Z",
  turns: [
    "M74.8 54.4Q103.6 43.2 139.6 44.1",
    "M74.8 51.8Q98.2 32.9 127.9 30.3",
    "M73.9 49.3Q83.8 29.5 99.1 20.9",
    "M73 48.4Q73 36.4 72.1 30.3",
    "M71.2 51.8Q65.8 45 59.5 41.5",
  ],
};
/** From behind the turns cross, and go under one another at the middle. */
const BACK: Wound = {
  outline: FRONT.outline,
  turns: [
    "M57.7 42.4Q87.4 41.5 110.8 58.7",
    "M68.5 32.1Q98.2 34.6 125.2 57",
    "M142.3 42.4Q121.6 41.5 106.3 50.1",
    "M131.5 32.1Q114.4 32.9 100.9 42.4",
    "M85.6 24.3Q100 26 110.8 33.8",
  ],
};
const WOUND: Record<RedesignView, Wound> = {
  down: FRONT,
  left: SIDE,
  up: BACK,
};
const wound = (k: Kit, dir: RedesignView) => {
  const { outline, turns } = WOUND[dir],
    roll = smooth(
      capPlaces(dir, CAP).edge.map(([x, y]) => [x, y - 2]),
      false,
    );
  return `<g data-hat="worn">${
    k.form(
      outline,
      clothFill(k, "turban", SAFFRON, [54, 24, 142, 66]),
      turns
        .map(
          (d) =>
            group(line(d, SAFFRON.deep, 6, 0.28), "translate(0 3)") +
            group(line(d, SAFFRON.light, 2.2, 0.8), "translate(0 -2.4)") +
            line(d, SAFFRON.deep, 1.9),
        )
        .join(""),
    ) +
    // The first turn, round the brow.
    line(roll, INK, 11.4) +
    line(roll, SAFFRON.base, 7.4) +
    group(line(roll, SAFFRON.deep, 2.4, 0.5), "translate(0 3)") +
    group(line(roll, SAFFRON.light, 2, 0.85), "translate(0 -2.4)")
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
/** The loose end of the cloth, hanging behind. */
const tail = (k: Kit) =>
  k.form(
    "M-7 0Q-9 16 -8 30Q0 33 8 30Q7 14 6 0Z",
    clothFill(k, "tail", SAFFRON, [-8, 2, 8, 30]),
    line("M-2 3Q-3.4 16 -2.6 26M3 3Q3 14 3.6 26", SAFFRON.deep, 1.4, 0.7) +
      line("M-9 27.4Q0 30.4 9 27.4", JEWEL.mid, 2.6),
  );
/** Hung from under the turban, so it is drawn before it. */
const TAIL: Partial<Record<RedesignView, string>> = {
  left: "translate(137 60) rotate(-12)",
  up: "translate(100 61)",
};
const PIN: Record<RedesignView, string> = {
  down: "translate(100 51)",
  left: "translate(68 49)",
  up: "translate(100 51) scale(-1 1)",
};
export const turban = (k: Kit, dir: RedesignView) => {
  const hung = TAIL[dir],
    plume = group(feather(k), PIN[dir]);
  return (
    (dir === "up" ? plume : "") +
    (hung ? group(tail(k), hung) : "") +
    wound(k, dir) +
    (dir === "up" ? "" : plume + group(jewel, PIN[dir]))
  );
};
