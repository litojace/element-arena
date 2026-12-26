import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, NAVY, RED, WHITE } from "./cloth";

const SKIRT = cutTo({ hem: 160, wide: [33.4, 34.6], sag: 6 }),
  BLOUSE = cutTo({ hem: 147, wide: [30.6, 31], sag: 5 });
const PLEATS = [-0.86, -0.6, -0.34, -0.08, 0.18, 0.44, 0.7, 0.92];
/** Pleats pressed all one way, two white lines round the hem. */
const skirt = (k: Kit, dir: RedesignView) => {
  const on = SKIRT.on[dir === "left" ? "side" : "front"];
  return k.form(
    on.band(138, 161),
    clothFill(k, "skirt", NAVY, [64, 140, 136, 160]),
    PLEATS.map((u, i) =>
      fold(k, `pleat${i}`, on.down(u, 140, 168), 5, NAVY),
    ).join("") +
      line(on.level(154.4), WHITE.base, 1.7) +
      line(on.level(157.6), WHITE.base, 1.7) +
      PLEATS.map((u) => seam(on.down(u, 142, 168), NAVY, 1.4)).join(""),
  );
};
/** The sailor collar: two ends meeting low in front, a square down the back. */
const COLLAR: Record<RedesignView, { shape: string; tape: string }> = {
  down: {
    shape:
      "M70 108Q84 118 100 120Q116 118 130 108L133 118Q122 128 104 137H96Q78 128 67 118Z",
    tape: "M70.6 117.6Q81 126 98.6 133.4M129.4 117.6Q119 126 101.4 133.4",
  },
  left: {
    shape:
      "M74 109Q83 118 97 119.6Q114 118 126 108L132 120Q127 131 117 132Q104 129 88 136L83 136Q74 128 72 119Z",
    tape: "M75.6 119Q79 127 86 132.4Q102 125.6 115.6 128.4Q125 127 128.6 119.6",
  },
  up: {
    shape:
      "M69 108Q84 117 100 118Q116 117 131 108L135 137Q118 142 100 142Q82 142 65 137Z",
    tape: "M69.4 121L68.8 133.8Q84 138 100 138Q116 138 131.2 133.8L130.6 121",
  },
};
/** The scarf's knot, and its two ends. */
const scarf = (k: Kit) =>
  k.form(
    "M-2 0Q-9 8 -10 18L-5.4 16.4L-2.4 19.6Q1 10 2 1Z",
    clothFill(k, "s1", RED, [-10, 2, 2, 18]),
    line("M-3 4Q-6 10 -6.4 14", RED.light, 1.2, 0.8),
  ) +
  k.form(
    "M2 0Q9 8 10 18L5.4 16.4L2.4 19.6Q-1 10 -2 1Z",
    clothFill(k, "s2", RED, [-2, 2, 10, 18]),
    line("M3 4Q6 10 6.4 14", RED.light, 1.2, 0.8),
  ) +
  path(
    "M-5.4 -4Q0 -6.8 5.4 -4Q7 0 5.4 4Q0 6.6 -5.4 4Q-7 0 -5.4 -4Z",
    RED.base,
    "",
  ) +
  line("M-3 -3.4Q0 -4.8 3 -3.4", RED.light, 1.2);
/** A bosun's whistle on its cord, over the heart. */
const whistle =
  line("M-6 -13Q-4 -5 0 0", INK, 3.6) +
  line("M-6 -13Q-4 -5 0 0", "#fffaf0", 1.7) +
  path(
    "M-1 -2H8V2H4Q4 7 0 7Q-4.6 6.4 -4 2Q-3.4 -2 -1 -2Z",
    GOLD.mid,
    ' stroke-width="1.6"',
  ) +
  dot(-0.2, 2.6, 1.3, 1.3, GOLD.deep) +
  line("M0 -.6H6", GOLD.lit, 1);
export const middy = (k: Kit, dir: RedesignView) => {
  const { shape, tape } = COLLAR[dir];
  return (
    skirt(k, dir) +
    garment(k, dir, {
      cut: BLOUSE,
      cloth: WHITE,
      ink: INK,
      folds: [
        [-0.78, 136, 5],
        [0.78, 136, 5],
      ],
      sewnOn: (_, on) =>
        line(on.level(143), NAVY.base, 3.4) +
        (dir === "down" ? sewn(whistle, on.spot(0.5, 135)) : ""),
    }) +
    k.form(
      shape,
      clothFill(k, "collar", NAVY, [70, 110, 130, 138]),
      line(tape, WHITE.base, 1.8),
    ) +
    (dir === "up"
      ? ""
      : `<g transform="translate(${dir === "left" ? 85.6 : 100} 135)${dir === "left" ? " scale(.86 1)" : ""}">${scarf(k)}</g>`)
  );
};
