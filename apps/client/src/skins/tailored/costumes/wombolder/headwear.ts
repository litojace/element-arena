import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { woundCloth, type WoundBand } from "../../props/wound-cloth";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * The field hand's khăn đầu rìu: a coarse cloth bound tight round the hair and
 * knotted at the brow, its two ends standing up like the head of an axe.
 */
const HEMP = {
  lit: "#fff3d2",
  base: "#dcc08a",
  deep: "#8e6832",
  ink: "#5a3d1a",
};
const BAND: Record<RedesignView, Omit<WoundBand, "turns" | "tones">> = {
  down: {
    outer: [
      [59.8, 71.4],
      [62.6, 66.6],
      [77, 59.6],
      [100, 57],
      [123, 59.6],
      [137.4, 66.6],
      [140.2, 71.4],
    ],
    // Clear of the brows, whose ends reach the temples.
    inner: [
      [59.4, 75.4],
      [64, 74.4],
      [79, 71.4],
      [100, 70],
      [121, 71.4],
      [136, 74.4],
      [140.6, 75.4],
    ],
  },
  left: {
    outer: [
      [64, 68.4],
      [73, 60],
      [94, 55.6],
      [115, 59],
      [131, 67],
      [140.6, 80],
      [139, 90],
    ],
    inner: [
      [64, 68.4],
      [74, 71.6],
      [93, 68.6],
      [112, 71],
      [126, 77.6],
      [135, 84.6],
      [139, 90],
    ],
  },
  up: {
    outer: [
      [57.4, 73],
      [62, 65],
      [78, 61],
      [100, 59.6],
      [122, 61],
      [138, 65],
      [142.6, 73],
    ],
    inner: [
      [57.4, 73],
      [63, 77.6],
      [79, 81.4],
      [100, 82.6],
      [121, 81.4],
      [137, 77.6],
      [142.6, 73],
    ],
  },
};
const end = (turn: number) =>
  group(
    path("M-3 0Q-3.6 -8 -8.6 -16.6Q0 -20.6 8.6 -16.6Q3.6 -8 3 0Z", HEMP.base) +
      flat("M0 0Q1 -10 0 -18.4Q5 -18.4 8 -16.6Q3.4 -8 3 0Z", HEMP.deep, 0.4) +
      line("M-6.6 -14.4Q0 -17.6 6.6 -14.4", HEMP.ink, 1.1, 0.7),
    `rotate(${turn})`,
  );
const heart =
  path("M-7 -4.6Q0 -8 7 -4.6Q9 0 7 4.6Q0 8 -7 4.6Q-9 0 -7 -4.6Z", HEMP.base) +
  line("M-3.4 -4.4Q-1.8 0 -3.4 4.4M2.6 -4.8Q4 0 2.6 4.8", HEMP.deep, 1.3);
const knot = (at: string) => group(end(-36) + end(32) + heart, at);
/** From the side: the far end behind, the knot narrow, the near end toward us. */
const knotAside = group(
  group(end(-20), "translate(-1 0) scale(.5 .94)") +
    group(end(30), "translate(1.6 0) scale(.72 1)") +
    group(heart, "scale(.62 1)"),
  "translate(65.4 66.6) rotate(14)",
);
const KNOT = "translate(100 64) scale(1.06)";
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      woundCloth(k, "dauriu", { ...BAND[dir], turns: 3, tones: HEMP }),
  },
  ...(dir === "left"
    ? { flame: { over: () => knotAside } }
    : dir === "down" && { flame: { over: () => knot(KNOT) } }),
});
