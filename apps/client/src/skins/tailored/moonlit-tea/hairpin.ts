import { dot, group, line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit } from "../types";

/**
 * A kanzashi: one blossom on a lacquered stick, worn over the left temple. The
 * art is drawn round (0, 0) for the front, and leans the other way behind.
 */
export type PinSpot = readonly [x: number, y: number, turn: number];
export const TEMPLE: Record<RedesignView, PinSpot> = {
  down: [134, 67, 10],
  left: [113, 67, 6],
  up: [66, 67, -10],
};
/** The stick's end, that comes out of the fur past the blossom. */
export const stick = (ink: string, lacquer = "#8c2f45") =>
  line("M-9 -8L-17 -15", ink, 5) +
  line("M-9 -8L-17 -15", lacquer, 2.6) +
  dot(-17.6, -15.6, 3.6, 3.6, ink) +
  dot(-17.6, -15.6, 2.3, 2.3, lacquer) +
  dot(-18.3, -16.3, 0.8, 0.8, "#ffd9df");
export const hairpin =
  (
    art: (k: Kit) => string,
    size = 1,
    at: Record<RedesignView, PinSpot> = TEMPLE,
    /** Over the right temple: the art turned over. */
    onRight = false,
  ) =>
  (dir: RedesignView) =>
  (k: Kit) => {
    const [x, y, turn] = at[dir],
      flip = (dir === "up") !== onRight ? -1 : 1;
    return group(
      art(k),
      `translate(${x} ${y}) rotate(${turn}) scale(${flip * size} ${size})`,
    );
  };
