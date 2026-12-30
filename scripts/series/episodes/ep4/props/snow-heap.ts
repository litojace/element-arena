/** What lies on the ice after the door's cap of snow has come down. */
import { shadowUnder, upright, type Thing } from "../../ep3/roof/placed-art";
import type { Place } from "../../ep2/kitchen/lens";
import { drawnAt } from "../lake/shore-things";
import { snowOn } from "../lake/snow";

/** `lies`: how much of it has landed, 0 to 1. */
export const snowHeap =
  (at: Place, lies: number): Thing =>
  (lens) => {
    if (lies <= 0.02) return [];
    const half = 20 + 14 * lies,
      art = drawnAt({ x: -44, y: -22, w: 88, h: 30 }, 8, (c) =>
        snowOn(c, [-half, half], 0, 13 * lies, { hangs: 1 }),
      );
    return [
      shadowUnder(lens, at, [half * 2, 14]),
      upright(lens, art, { at, layer: 8 }),
    ];
  };
