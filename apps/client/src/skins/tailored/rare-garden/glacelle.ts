import type { RedesignView } from "../../../champion-redesign/registry";
import { BLOUSE, garment, sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { flat, group, line } from "../../../champion-redesign/kit";
import { sides } from "../props/tilted-ring";
import { waterLily } from "../sun-dynasty/props/water-lily";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#6a2a4a";
const ROSE = fabric("silk", "#f27aa8", { light: "#ffd2e2", deep: "#a83a6c" }),
  BLUSH = fabric("silk", "#ffc3d8", { light: "#fff4f8", deep: "#e57ba4" }),
  LEAF = "#4f9f5a";
/** Two rows of petals below a plain bodice, the pale one on top. */
const dress = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)];
  return (
    petalRing(k, on, {
      name: "low",
      cut: "round",
      cloth: ROSE,
      ink: INK,
      at: 136,
      count: 6,
      between: true,
      long: 24,
      wide: 10,
    }) +
    petalRing(k, on, {
      name: "high",
      cut: "round",
      cloth: BLUSH,
      ink: INK,
      at: 132,
      count: 6,
      long: 19,
      wide: 9.6,
    }) +
    garment(k, dir, {
      cut: {
        ...BLOUSE,
        shape: {
          front:
            "M84 106Q77 112 74 121Q71.6 128 70.6 135Q84 141 100 141Q116 141 129.4 135Q128.4 128 126 121Q123 112 116 106Z",
          side: "M86 106Q80 112 76.4 121.6Q74 128 73 135Q86 141 101 141Q117 141 130 135Q128 128 123 120.6Q119 112 113 106Z",
        },
        hem: 135,
      },
      cloth: ROSE,
      ink: INK,
      folds: [
        [-0.5, 122, 5],
        [0.5, 122, 5],
      ],
      sewnOn: (_, drape) =>
        line(drape.level(133), LEAF, 4.4) +
        line(drape.level(131.8), "#a9d878", 1.1, 0.8),
    })
  );
};
/** The lotus by one ear, open on its pad. */
const lotus = (k: Kit, dir: RedesignView) => {
  const y = 63,
    [a, b] = sides("glacelle", dir, y),
    x = dir === "down" ? a + 13 : dir === "up" ? b - 13 : (a + b) / 2 + 2,
    turn = dir === "down" ? -16 : dir === "up" ? 16 : 0;
  return group(
    flat("M-17 1Q-15 -6 0 -6Q15 -6 17 1Q13 9 0 9Q-13 9 -17 1Z", INK) +
      flat(
        "M-15 1Q-13 -4.4 0 -4.4Q13 -4.4 15 1Q11.6 7 0 7Q-11.6 7 -15 1Z",
        LEAF,
      ) +
      line("M0 2L-12 1M0 2L-6 6M0 2L7 6M0 2L12 1", "#2f7044", 1.1, 0.8) +
      waterLily(k, "lotus", {
        at: [0, 3],
        size: 1.12,
        tones: { lit: "#fff6cf", base: "#ffc3d8", deep: "#ee6a9c" },
        ink: INK,
        leaf: LEAF,
      }),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};

/**
 * Glacelle "Water Lily": a dress of satin petals, row over row like the flower
 * that lies open by its ear.
 */
export const GLACELLE: TailoredCostume = {
  ownCrest: true,
  dress: ({ dir }) => ({
    body: { over: (k) => dress(k, dir) },
    flame: { over: (k) => lotus(k, dir) },
  }),
};
