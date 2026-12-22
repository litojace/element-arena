import { rocks } from "../fx-bits/earth";
import { soilOf } from "../fx-bits/soil";
import { roughStone, stoneOf, type StoneTones } from "../fx-bits/stone";
import { chipsHit } from "./chips-hit";

/** An earth move lands: chips of stone for Terradon, clods for Wombolder. */
const earthHit = (tonesOf: (color: number) => StoneTones) =>
  chipsHit(
    (color) => {
      const tones = tonesOf(color);
      return (g, c) =>
        roughStone(g, c.x, c.y, c.r, c.turn, tones, {
          sides: 5,
          seed: c.seed,
          alpha: c.alpha,
        });
    },
    (fx, x, y) => rocks(fx, x, y, 4, [80, 200], [100, 220], { size: [1.6, 3] }),
  );

export const stoneHit = earthHit(stoneOf);
export const clodHit = earthHit(soilOf);
