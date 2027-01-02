import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import {
  goggle,
  type Cup,
} from "../../../../champion-redesign/plush/voltkit-goggles";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { stitches } from "../../folds";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { roundCap, roundCapPlaces, type RoundCap } from "../kit/round-cap";
import { HIDE, INK, LENS } from "./cloth";

const CAP: RoundCap = {
  head: "halcyra",
  cloth: HIDE,
  brow: 67,
  nape: 78,
  top: 37,
  worn: ({ rib, level }, dir) =>
    (dir === "left" ? [-0.25, 0.25] : [-0.5, 0.5])
      .map(
        (u) =>
          line(rib(u), HIDE.deep, 1.7) +
          stitches(rib(u, 2.6), HIDE.light, 1.1, 2.2),
      )
      .join("") +
    stitches(level(4), HIDE.light, 1.2, 2.2) +
    line(level(11), INK, 7.4) +
    line(level(11), HIDE.deep, 4.8),
};
const lens = (k: Kit, name: string) =>
  dot(0, 0, 10.6, 9.8, INK) +
  dot(0, 0, 9, 8.2, GOLD.mid) +
  line("M-6.8 -3.6A7.8 7.4 0 0 1 0 -7.4", GOLD.lit, 1.5) +
  dot(0, 0, 6.7, 6, INK) +
  dot(
    0,
    0,
    5.6,
    4.9,
    k.linear(
      name,
      [-5, -5, 5, 5],
      [
        [0, LENS.lit],
        [0.5, LENS.mid],
        [1, LENS.deep],
      ],
    ),
  ) +
  flat("M-3.6 1.4L.6 -4H2.8L-1.8 3Z", "#ffffff", 0.85);
/** From the side: two brass cups that stand off the helmet's front. */
const CUPS = {
  far: { at: [64, 55.4], size: [5.4, 9], out: [-5, -2.2], lean: 24 },
  near: { at: [76, 54.6], size: [7.4, 9.9], out: [-5.6, -2.4], lean: 21 },
} satisfies Record<string, Cup>;
const aside = (k: Kit) => {
  const colors = { dark: INK, glow: LENS.mid, accent: LENS.deep };
  return (
    goggle(k, colors, "far", CUPS.far, GOLD.mid) +
    goggle(k, colors, "near", CUPS.near, GOLD.mid)
  );
};
/** The flap over an ear, buttoned up at its end. */
const flap = (k: Kit) =>
  k.form(
    "M-9 -4Q0 -7 9 -4Q10 8 5 16Q0 20 -5 16Q-10 8 -9 -4Z",
    clothFill(k, "flap", HIDE, [-9, -4, 9, 16]),
    line("M-6 6Q-5 12 -3 14.6", HIDE.light, 1.3, 0.7),
  ) +
  group(
    path("M-2.4 -2.4H2.4V2.4H-2.4Z", GOLD.mid, ' stroke-width="1.6"') +
      line("M-1.2 -1H1.2", GOLD.lit, 1),
    "translate(0 11)",
  );
/** A flyer's leather helmet, its goggles pushed up on the brow. */
export const flyersHelmet = (k: Kit, dir: RedesignView) => {
  const { edge } = roundCapPlaces(dir, CAP),
    [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1];
  const flaps =
    dir === "left"
      ? group(flap(k), "translate(112 80) rotate(-4)")
      : group(flap(k), `translate(${ax + 2} ${ay + 3}) rotate(8) scale(.7 1)`) +
        group(flap(k), `translate(${bx - 2} ${by + 3}) rotate(-8) scale(.7 1)`);
  const goggles: Record<RedesignView, () => string> = {
    up: () =>
      group(
        dot(0, 0, 3.8, 3.8, INK) + dot(0, 0, 2.5, 2.5, GOLD.mid),
        "translate(100 60)",
      ),
    left: () => aside(k),
    down: () =>
      line("M94 55H106", INK, 6.4) +
      line("M94 55H106", GOLD.mid, 3.2) +
      group(lens(k, "l"), "translate(87.6 55)") +
      group(lens(k, "r"), "translate(112.4 55)"),
  };
  return flaps + roundCap(k, dir, CAP) + goggles[dir]();
};
