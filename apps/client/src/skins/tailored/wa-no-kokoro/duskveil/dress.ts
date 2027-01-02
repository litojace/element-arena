import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { shoulderCloth } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import { lit } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { haori, sideOf, underKimono, type HaoriFit } from "../haori";
import { ASH, CREAM, INK, RED, SASH, SHADE, WISP } from "./cloth";

/**
 * An ash-gray haori over its own tattered robe in lantern red, a dark sash
 * between them, and will-o'-the-wisps dyed round the haori's hem.
 */
const FIT: HaoriFit = {
  cut: {
    front:
      "M85 104Q76 111 72.4 121Q67 132 64.4 141Q61 148 58.4 153.6Q79 160 100 160Q121 160 141.6 153.6Q139 148 135.6 141Q133 132 127.6 121Q124 111 115 104Z",
    side: "M86 104Q80 111 77 121Q73 133 71.6 142Q70.4 148 69.4 153.4Q87 160 104 159.4Q123 158.4 139.4 152.6Q135 143 129 132Q123 121 119 112L114 104Z",
  },
  on: {
    front: drape([
      [108, 79, 121, 4],
      [121, 72.4, 127.6, 5],
      [141, 64.4, 135.6, 5.6],
      [156, 57.4, 142.6, 5],
    ]),
    side: drape([
      [108, 82, 117, 3],
      [121, 77, 123, 4],
      [142, 71.6, 133.4, 5],
      [156, 69, 140.6, 4.6],
    ]),
  },
  hem: 154,
};
/** A wisp of ghost fire: a round flame whose tail curls as it drifts. */
const FLAME =
    "M-0.6 5Q-5.4 4.4 -5 -0.4Q-4.4 -4.6 -0.4 -5.4Q3 -6.6 2.6 -11Q7.4 -7 5.6 -1Q4.4 4.8 -0.6 5Z",
  HEART =
    "M-0.4 3Q-3 2.6 -2.6 -0.2Q-1.8 -2.4 0.6 -2.8Q3 -1.6 2.4 0.6Q1.8 2.8 -0.4 3Z";
type Wisp = readonly [u: number, v: number, size: number];
const WISPS: Record<RedesignView, readonly Wisp[]> = {
  down: [
    [-0.76, 143, 0.86],
    [0.74, 144, 0.86],
  ],
  left: [
    [0.62, 143, 0.86],
    [0.1, 145, 0.7],
  ],
  up: [
    [-0.6, 143.6, 0.86],
    [0.26, 140, 1.1],
    [0.62, 144, 0.8],
  ],
};
const wisp = ([x, y]: Pt, size: number, index: number) =>
  group(
    lit(
      flat(FLAME, WISP.base) + flat(HEART, WISP.lit),
      WISP.base,
      "pulse",
      index,
    ),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size})`,
  );
const wisps = (on: Drape, dir: RedesignView) =>
  line(on.level(151), RED.base, 1.7) +
  WISPS[dir]
    .map(([u, v, size]) => {
      const { x, y } = on.spot(u, v);
      return wisp([x, y], size, 0);
    })
    .join("");
const sash = (k: Kit, on: Drape) =>
  k.form(
    on.band(136, 145.6),
    clothFill(k, "sash", SASH, [72, 138, 128, 144]),
    line(on.level(139.2), CREAM, 1.1, 0.9) +
      fading(k, "sashfar", on.down(1, 132, 150), 13, SASH.deep, 0.6, true),
  );
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  return (
    wraithRobe(k, dir, RED) +
    underKimono(k, view, {
      cloth: RED,
      neck: CREAM,
      piping: CREAM,
      ink: INK,
      shade: SHADE,
    }) +
    (dir === "up" ? "" : sash(k, FIT.on[sideOf(dir)])) +
    haori(k, dir, {
      cloth: ASH,
      ink: INK,
      shade: SHADE,
      cord: [RED.light, RED.deep],
      band: RED,
      worn: wisps,
      fit: FIT,
    })
  );
};

/** Its wide sleeves, the red lining turned back at their ends. */
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", ASH, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      ASH,
    ) +
      shoulderCloth(k, ASH) +
      headShade(k, ASH, SHADE) +
      path(
        WRAITH_CUFF,
        clothFill(k, "cuff", RED, [126, 150, 152, 154]),
        ' stroke-width="1.4"',
      ),
    { outline: cut.edge },
  );
/** Of its own arms only the hands stay. */
const HANDS = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
export const sleeves = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve, INK);
  return {
    ...(armL && { armL: { ...armL, keep: HANDS.left } }),
    armR: { ...armR, keep: view.dir === "left" ? HANDS.near : HANDS.right },
  };
};
