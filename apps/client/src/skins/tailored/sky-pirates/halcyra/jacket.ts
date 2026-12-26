import {
  dot,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { fur } from "../../stars-stripes/props/fur";
import type { Kit, TailoredLayers } from "../../types";
import { GOLD } from "../kit/gold";
import { FLEECE, HIDE, INK, SILK } from "./cloth";
import { propellerPack } from "./propeller-pack";

const JACKET = cutTo({ hem: 155, wide: [34.6, 34], sag: 6 });
/** Its big collar of fleece, turned down. */
const COLLAR: Record<RedesignView, string> = {
  down: "M70 111Q82 121 100 123Q118 121 130 111",
  left: "M73 111Q82 120 96 122Q114 120.6 127 111",
  up: "M70 111Q84 120.6 100 121.6Q116 120.6 130 111",
};
/** The scarf, knotted under the beak, its two ends hanging. */
const scarf = (k: Kit) =>
  k.form(
    "M-3 0Q-11 13 -11 30Q-6 33 -1 30.6Q2 14 3 1Z",
    clothFill(k, "s1", SILK, [-11, 2, 2, 28]),
    line("M-3 5Q-6 16 -6.6 25", SILK.deep, 1.3, 0.7) +
      line("M-12 26.4Q-6 29.4 0 27", "#c93a34", 2.4),
  ) +
  k.form(
    "M0 0Q8 10 10 24Q6 27.4 1.4 26Q-1 12 -3 2Z",
    clothFill(k, "s2", SILK, [-2, 2, 10, 24]),
    line("M2.6 5Q5 13 5.6 20", SILK.deep, 1.3, 0.7) +
      line("M0 22.4Q6 24 11 21", "#c93a34", 2.4),
  ) +
  path(
    "M-7 -4.6Q0 -8.6 7 -4.6Q9.4 0 7 4.8Q0 8 -7 4.8Q-9.4 0 -7 -4.6Z",
    SILK.base,
    "",
  ) +
  line("M-3 -3.8Q-4.6 0 -2.8 3.6M3 -4Q4.6 0 3 3.8", SILK.deep, 1.3, 0.8);
export const flyingJacket = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    on = JACKET.on[dir === "left" ? "side" : "front"];
  return (
    garment(k, dir, {
      cut: JACKET,
      cloth: HIDE,
      ink: INK,
      folds: [
        [-0.74, 138, 5],
        [0.74, 138, 5],
      ],
      sewnOn: () =>
        dir === "up"
          ? seam(on.down(0, 118, 156), HIDE, 1.6)
          : // A zip down the front, a ring to pull it by, a slant pocket.
            line(smooth(on.down(c, 118, 158), false), INK, 4.6) +
            line(smooth(on.down(c, 118, 158), false), GOLD.mid, 2.4) +
            `<path d="${smooth(on.down(c, 118, 158), false)}" fill="none" stroke="${GOLD.deep}" stroke-width="2.4" stroke-linecap="butt" stroke-dasharray="1 1.8"/>` +
            [-0.5, 0.5]
              .filter((u) => Math.abs(c + u) < 0.9)
              .map((u) =>
                sewn(
                  line(
                    `M${-5 * Math.sign(u)} -3L${5 * Math.sign(u)} 3`,
                    HIDE.deep,
                    2.4,
                  ) + dot(5 * Math.sign(u), 3, 1.5, 1.5, GOLD.mid),
                  on.spot(c + u, 141),
                ),
              )
              .join(""),
    }) +
    fur(on.level(154), 7, FLEECE) +
    fur(COLLAR[dir], 9.4, FLEECE) +
    (dir === "up" ? "" : sewn(scarf(k), on.spot(c, 122)))
  );
};
/** Hide down to the bend of the wing, a fleece cuff, its feathers free below. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q118 124 112 110Z",
    outline: "M124 110.6Q135 113 142 121Q149 130 151.4 140",
    hem: "M150 139.4Q142 144.6 134 141.6Q127 144.6 120 141",
  },
  /** From behind it goes on to the middle of the back. */
  behind: {
    shape:
      "M99 118Q116 112.4 130 114Q137 116 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q110 146 99 144Z",
    outline: "M130 114Q137 116 142 121Q149 130 151.4 140",
    hem: "M150 139.4Q142 144.6 134 141.6Q127 144.6 119 141Q110 144.6 99 142.6",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q136 134 139.6 141Q130 149.4 117 146.4Q104 145.4 98 139Q93 130 95 122Z",
    outline: "M129 125.6Q136 134 139.6 141",
    hem: "M138 140.6Q129 147.4 117 144.8Q105 144 99 138.6",
  },
} as const;
const sleeve = (k: Kit, name: string, view: keyof typeof SLEEVE) => {
  const { shape, outline, hem } = SLEEVE[view];
  return (
    k.form(
      shape,
      clothFill(k, name, HIDE, [100, 112, 148, 142]),
      fold(
        k,
        `${name}f`,
        [
          [122, 116],
          [130, 128],
          [131, 146],
        ],
        6,
        HIDE,
        { depth: 0.7 },
      ),
      { outline },
    ) + fur(hem, 7, FLEECE)
  );
};
export const flyersWings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => sleeve(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => sleeve(k, "r", "open") },
          armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
        }
      : {
          // The wings' layer lies over the jacket from behind; so does the pack.
          wings: {
            over: (k) =>
              sleeve(k, "r", "behind") +
              mirrored(sleeve(k, "l", "behind")) +
              fur(COLLAR.up, 9.4, FLEECE) +
              propellerPack(k, dir),
          },
        };
