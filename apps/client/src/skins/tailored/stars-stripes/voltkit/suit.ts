import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { flapOverTail } from "../../over-tail/flap";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import type { Kit } from "../../types";
import { seat } from "../props/seat";
import { star } from "../props/star";
import { BLUE, GOLD, INK, RED, STEEL, WHITE } from "./cloth";

/** A round patch: a gold star over an orbit, on blue. */
const patch =
  dot(0, 0, 7.6, 7.6, INK) +
  dot(0, 0, 6.4, 6.4, BLUE.base) +
  `<ellipse rx="5.6" ry="2" fill="none" stroke="#ffffff" stroke-width="1.1" transform="rotate(-24)"/>` +
  flat(star(4), GOLD);
/** Where the suit's hoses screw on. */
const valve = (color: string) =>
  dot(0, 0, 4.4, 4.4, INK) +
  dot(0, 0, 3.2, 3.2, color) +
  dot(0, 0, 1.4, 1.4, "#ffffff", 0.9);
/** The little box of switches on the chest. */
const panel = (k: Kit) =>
  k.form(
    "M-10 -6.4Q0 -7.6 10 -6.4V6.4Q0 7.8 -10 6.4Z",
    k.linear(
      "box",
      [0, -7, 0, 7],
      [
        [0, "#ffffff"],
        [1, "#a9b5d6"],
      ],
    ),
    flat("M-7.6 -4.2H1.4V0.4H-7.6Z", "#1c2a66") +
      line("M-6.4 -1L-4.4 -3L-2.6 -.6L-.2 -2.6", "#7ff3ff", 1.1) +
      dot(5.4, -2.6, 1.9, 1.9, RED) +
      dot(-5.4, 3.6, 1.4, 1.4, GOLD) +
      dot(-1.2, 3.8, 1.4, 1.4, "#49c98b") +
      line("M2.8 3.8H7.8", INK, 1.6),
    { extra: ' stroke-width="1.8"' },
  );
const sewnOn = (k: Kit, on: Drape, dir: RedesignView) => {
  const front = dir === "left" ? -0.52 : 0;
  const belt =
    line(on.level(150), BLUE.deep, 8.4) +
    line(on.level(150), BLUE.base, 6.4) +
    line(on.level(148), BLUE.light, 1, 0.8);
  if (dir === "up") return belt;
  const chest =
    dir === "left"
      ? sewn(valve(RED), on.spot(-0.1, 131)) + sewn(patch, on.spot(0.62, 128))
      : sewn(valve(RED), on.spot(-0.52, 141.6)) +
        sewn(valve("#4f8bff"), on.spot(0.52, 141.6)) +
        sewn(patch, on.spot(0.5, 126.6), 0.82) +
        sewn(
          line("M-4 -2.4H4", RED, 2) + line("M-4 1.4H4", BLUE.base, 2),
          on.spot(-0.5, 126.6),
        );
  return (
    seam(on.down(front, 116, 162), WHITE, 1.4) +
    chest +
    belt +
    sewn(
      path("M-5 -4.4H5V4.4H-5Z", GOLD, ' stroke-width="1.7"') +
        flat(star(3), "#ffffff"),
      on.spot(front, 150),
    ) +
    sewn(panel(k), on.spot(front, 137), dir === "left" ? 0.9 : 1)
  );
};
/** The ring a helmet locks on, open round the neck. */
const neckRing = (k: Kit, dir: RedesignView) => {
  const d =
    dir === "left"
      ? "M73 113Q98 127 124 112"
      : dir === "up"
        ? "M72 112Q100 122 128 112"
        : "M72 113Q100 127 128 113";
  return (
    line(d, INK, 10.4) +
    line(d, clothFill(k, "ring", BLUE, [72, 112, 128, 120]), 7.4) +
    `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="1 6" opacity=".9"/>`
  );
};
export const suit = (k: Kit, dir: RedesignView) =>
  seat(k, dir, WHITE) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WHITE,
    ink: INK,
    backSeam: true,
    sewnOn,
  }) +
  neckRing(k, dir);

/** The life-support pack on its back: a padded box, its hoses and two lamps. */
const pack = (k: Kit) =>
  k.form(
    "M-20 -18Q-19 -23 -13 -23H13Q19 -23 20 -18V15Q19 20 13 20H-13Q-19 20 -20 15Z",
    k.linear(
      "pack",
      [-20, -22, 20, 20],
      [
        [0, "#ffffff"],
        [0.55, "#dfe5f4"],
        [1, "#93a0c8"],
      ],
    ),
    flat("M-22 9H22V22H-22Z", BLUE.base) +
      line("M-22 9H22", BLUE.light, 1.4) +
      line(
        "M-13 13V17M-8 13V17M-3 13V17M3 13V17M8 13V17M13 13V17",
        BLUE.deep,
        2,
      ) +
      flat("M-14 -17H14V4H-14Z", "#b9c4e2", 0.6) +
      line("M-15 -17.6H15", "#ffffff", 1.6),
  ) +
  group(patch, "translate(0 -6.4) scale(1.12)") +
  dot(-15.4, -18, 2.2, 2.2, INK) +
  dot(-15.4, -18, 1.2, 1.2, RED) +
  dot(15.4, -18, 2.2, 2.2, INK) +
  dot(15.4, -18, 1.2, 1.2, "#49c98b");
export const carriedPack = (k: Kit, dir: RedesignView) =>
  slungProp(
    "pack",
    group(
      pack(k),
      dir === "up"
        ? "translate(100 138)"
        : "translate(130 134) rotate(5) scale(.56 1)",
    ),
  );
/** The pack's lower pad: quilted white over a blue foot, two lamps on it. */
export const PACK_PAD = flapOverTail({
  top: 154,
  out: [80, 149],
  foot: 166.6,
  wide: [18.4, 18],
  cut: "round",
  fill: (k) =>
    k.linear(
      "pad",
      [82, 154, 118, 168],
      [
        [0, "#ffffff"],
        [0.55, "#e6ebf7"],
        [1, "#9aa7cd"],
      ],
    ),
  worn: (_, on) =>
    flat(on.band(163.4, 176), BLUE.base) +
    line(on.level(163.4), BLUE.deep, 1.8) +
    line(on.level(164.8), BLUE.light, 1, 0.8) +
    seam(on.down(-0.34, 154, 163), WHITE, 1.2) +
    seam(on.down(0.34, 154, 163), WHITE, 1.2) +
    line(on.level(155.6), "#ffffff", 1.4, 0.9),
  hungBy: () =>
    line("M88 152V158M112 152V158", INK, 6) +
    line("M88 152V158M112 152V158", STEEL, 3.6) +
    dot(88, 157, 1, 1, INK) +
    dot(112, 157, 1, 1, INK) +
    group(flat(star(4.6), INK) + flat(star(3.2), GOLD), "translate(100 160)"),
});
/** A toy rocket, standing on its fins at (0, 0). */
export const toyRocket = (k: Kit) => {
  const fin = (way: 1 | -1) =>
    path(
      `M${way * 5} -15Q${way * 13} -11 ${way * 12} 0L${way * 5} -4Z`,
      RED,
      ' stroke-width="1.8"',
    );
  return (
    path("M-3.6 -5H3.6L4.6 -.6H-4.6Z", STEEL, ' stroke-width="1.7"') +
    fin(-1) +
    fin(1) +
    k.form(
      "M-6.4 -4.4Q-10 -20 -5.4 -29Q-2.6 -34 0 -36Q2.6 -34 5.4 -29Q10 -20 6.4 -4.4Z",
      k.linear(
        "hull",
        [-8, 0, 8, 0],
        [
          [0, "#ffffff"],
          [0.5, "#f1f4fb"],
          [1, "#a7b3d6"],
        ],
      ),
      flat("M-12 -27.4H12V-40H-12Z", RED) +
        line("M-9 -9H9", BLUE.base, 3) +
        line("M-3 -31Q-2 -33 -1 -34", "#ffb3a8", 1.6),
    ) +
    dot(0, -19.6, 4.4, 4.4, INK) +
    dot(0, -19.6, 3, 3, "#7fd6ff") +
    dot(-1, -20.8, 1.1, 1, "#ffffff")
  );
};
