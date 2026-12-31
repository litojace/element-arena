import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { BRASS } from "../props/metal";
import { INK, PAD, PING } from "./cloth";

/** Over the head from cup to cup, padded on top. */
const FRONT =
  "M56 86Q55 64 72 56Q85 50.4 100 50.4Q115 50.4 128 56Q145 64 144 86";
const BAND: Record<RedesignView, string> = {
  down: FRONT,
  left: "M112 86Q113 64 104 50.6",
  up: FRONT,
};
const PADDED: Record<RedesignView, string> = {
  down: "M76 54.4Q88 50.2 100 50.2Q112 50.2 124 54.4",
  left: "M110 63Q108 55 104 50.6",
  up: "M76 54.4Q88 50.2 100 50.2Q112 50.2 124 54.4",
};
const band = (dir: RedesignView) =>
  line(BAND[dir], INK, 8.4) +
  line(BAND[dir], BRASS.base, 5.2) +
  line(BAND[dir], BRASS.light, 1.4, 0.9) +
  line(PADDED[dir], INK, 13) +
  line(PADDED[dir], PAD.base, 9.6) +
  line(PADDED[dir], PAD.light, 1.6, 0.7);
/** One big cup seen flat on: brass, a deep cushion, a grille that listens. */
const flatCup = (k: Kit) =>
  k.form(
    "M0 -18Q17 -18 17 0Q17 18 0 18Q-17 18 -17 0Q-17 -18 0 -18Z",
    clothFill(k, "cushion", PAD, [-15, -15, 16, 16]),
    "",
  ) +
  dot(0, 0, 11.6, 11.6, INK) +
  dot(0, 0, 10, 10, clothFill(k, "cupbrass", BRASS, [-9, -9, 9, 9])) +
  dot(0, 0, 6.4, 6.4, INK) +
  line("M-3.4 -2.6H3.4M-4.4 0H4.4M-3.4 2.6H3.4", PING, 1.3);
/** From the front, edge on: the cushion on the head, the brass outside it. */
const edgeCup = (k: Kit, name: string) =>
  k.form(
    "M-9 -11Q-13 0 -9 11L-3 13V-13Z",
    clothFill(k, name, BRASS, [-12, -11, -2, 12]),
    "",
  ) +
  path(
    "M-4 -16Q6 -19 8 -13Q10.4 0 8 13Q6 19 -4 16Q-7 0 -4 -16Z",
    clothFill(k, `${name}p`, PAD, [-6, -14, 9, 15]),
  ) +
  line("M-1 -12.4Q-2.6 0 -1 12", PAD.light, 1.5, 0.7);
export const headphones = (k: Kit, dir: RedesignView) =>
  band(dir) +
  (dir === "left"
    ? group(flatCup(k), "translate(112 93)")
    : group(edgeCup(k, "cl"), "translate(55 93)") +
      group(edgeCup(k, "cr"), "translate(145 93) scale(-1 1)"));
