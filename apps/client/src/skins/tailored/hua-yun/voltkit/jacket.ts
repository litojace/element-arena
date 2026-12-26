import { sewn } from "../../drape";
import { line } from "../../../../champion-redesign/kit";
import { hem } from "../../folds";
import { coin } from "../props/coin";
import { middleJacket } from "../middle-jacket";
import { CREAM, GOLD, INK, NIGHT, SCARLET } from "./cloth";

/**
 * The padded jacket: coins on both fronts, one great coin behind, a dark
 * brocade band between two gold cords round the hem.
 */
export const jacket = middleJacket({
  cloth: SCARLET,
  collar: NIGHT,
  under: CREAM,
  ink: INK,
  cord: GOLD.gold,
  buttonsAt: [126.4, 134.6, 142.8],
  worn: (_, on, dir) =>
    hem(on.level(157), SCARLET, NIGHT.base, NIGHT.light, 4) +
    line(on.level(152.4), GOLD.gold, 1.5) +
    Array.from({ length: 9 }, (_, i) =>
      sewn(
        `<path d="M0 -1.9L2.6 0L0 1.9L-2.6 0Z" fill="${GOLD.gold}"/>`,
        on.spot(-0.88 + i * 0.22, 156),
      ),
    ).join("") +
    (dir === "up"
      ? sewn(coin(10, GOLD), on.spot(0, 134))
      : (dir === "left" ? [0.34] : [-0.58, 0.58])
          .map((u) => sewn(coin(6, GOLD), on.spot(u, 141)))
          .join("")),
});
