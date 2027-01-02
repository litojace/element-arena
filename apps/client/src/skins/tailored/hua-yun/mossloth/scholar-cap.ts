import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import { edgeOn, type EdgePlace } from "../../props/edge-on";
import type { Kit } from "../../types";
import { INK, JADE, PINE } from "./cloth";

/**
 * A scholar's soft cap: a tall square crown of dark gauze, and round it a
 * second, lower wall that opens over the brow, where a piece of jade is sewn.
 */
interface Cap {
  crown: string;
  corners: string;
  wall: string;
  /** The wall's upper edge, folded over. */
  lip: string;
  foot: readonly Pt[];
  jade?: EdgePlace;
}
const CAP: Record<RedesignView, Cap> = {
  down: {
    crown: "M70 66L74 27Q100 21 126 27L130 66Q100 54 70 66Z",
    corners: "M86 24.6L84 60M114 24.6L116 60",
    wall: "M62 75L65 44Q80 40 94 46L100 56L106 46Q120 40 135 44L138 75Q100 57 62 75Z",
    lip: "M65 44Q80 40 94 46L100 56L106 46Q120 40 135 44",
    foot: [
      [61, 75.6],
      [80, 67],
      [100, 64.6],
      [120, 67],
      [139, 75.6],
    ],
    jade: { at: [100, 60.6], turn: 0 },
  },
  left: {
    crown: "M72 62L80 27Q104 21 126 30L133 70Q104 54 72 62Z",
    corners: "M96 23.6L95 58",
    wall: "M63 70L70 46L77 55Q80 43 92 41Q118 40 136 50L141 82Q104 58 63 70Z",
    lip: "M70 46L77 55Q80 43 92 41Q118 40 136 50",
    foot: [
      [62, 70.6],
      [82, 65.6],
      [104, 67],
      [124, 73],
      [142, 83],
    ],
    jade: { at: [66.6, 60.6], turn: 16 },
  },
  up: {
    crown: "M70 66L74 27Q100 21 126 27L130 66Q100 80 70 66Z",
    corners: "M86 24.6L84 60M114 24.6L116 60",
    wall: "M61 72L65 44Q100 36 135 44L139 72Q100 92 61 72Z",
    lip: "M65 44Q100 36 135 44",
    foot: [
      [60, 72.6],
      [80, 80.4],
      [100, 82.6],
      [120, 80.4],
      [140, 72.6],
    ],
  },
};
/** The piece of jade; from the side its edge is toward us. */
const stone = (k: Kit, dir: RedesignView, place: EdgePlace) => {
  const [x, y] = dir === "left" ? [0, 0] : place.at;
  const face = k.form(
    `M${x - 5.4} ${y - 5}H${x + 5.4}V${y + 5}H${x - 5.4}Z`,
    JADE,
    line(`M${x - 3} ${y - 2.6}h4`, "#ffffff", 1.5, 0.9),
  );
  return dir === "left"
    ? edgeOn(place, {
        shape: "M-5.4 -5L5.4 -5L5.4 5L-5.4 5Z",
        wall: "#3f8f6c",
        face,
        deep: 3,
      })
    : face;
};
export const scholarCap = (dir: RedesignView) => (k: Kit) => {
  const { crown, corners, wall, lip, foot, jade } = CAP[dir],
    d = smooth(foot, false);
  return (
    k.form(
      crown,
      clothFill(k, "crown", PINE, [72, 26, 130, 60]),
      line(corners, PINE.deep, 1.8) +
        line(corners, PINE.light, 0.9, 0.7).replace(
          "<path ",
          '<path transform="translate(-1.6 0)" ',
        ) +
        line("M78 30Q96 26 112 27", PINE.light, 1.6, 0.8),
    ) +
    k.form(
      wall,
      clothFill(k, "wall", PINE, [62, 44, 140, 74]),
      line(lip, PINE.light, 5, 0.75) +
        (dir === "up" ? line("M100 40V84", PINE.deep, 1.4, 0.8) : "") +
        fading(k, "wallfoot", foot, -8, PINE.deep, 0.6, true),
    ) +
    line(d, INK, 7.4) +
    line(d, PINE.deep, 4.6) +
    line(d, PINE.light, 1, 0.8) +
    (jade ? stone(k, dir, jade) : "")
  );
};
