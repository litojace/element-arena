import { dot, group } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** Marks a costume's steady light, so that a test can find it. */
export const steady = (art: string) => `<g class="soft-glow">${art}</g>`;

/**
 * The one light of a Grand Prix costume: a soft, steady shine painted round its
 * ornament, under it. It never blinks or breathes, so it costs no texture of
 * its own.
 */
export const softGlow = (
  k: Kit,
  name: string,
  color: string,
  [x, y, r]: readonly [x: number, y: number, r: number],
  strength = 0.8,
  /** How tall it is for its width: a wide pane has a flat one. */
  tall = 1,
) =>
  steady(
    group(
      dot(
        0,
        0,
        r,
        r,
        k.radial(
          `glow${name}`,
          [0, 0, r],
          [
            [0, color, strength],
            [0.5, color, strength * 0.55],
            [1, color, 0],
          ],
        ),
      ),
      `translate(${x} ${y}) scale(1 ${tall})`,
    ),
  );
