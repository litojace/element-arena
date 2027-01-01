/** A cloud goes before the sun: its shade comes over the whole picture from
 *  one side, soft at its edge, and stays. */
import type { Rgb } from "../engine/light";
import { FRAME } from "../engine/camera";
import type { Studio } from "../engine/studio";
import { beadsOf, flamesOf } from "../engine/tip-lights";

/** A third darker, and colder. */
const SHADE: Rgb = [0.56, 0.66, 0.84];
/** How wide its soft edge is, in frame widths. */
const EDGE = 1.6;

const css = (of: Rgb) => `rgb(${of.map((v) => Math.round(255 * v)).join(" ")})`;

/** `k`: how far it has come, 0 to 1. */
export function drawCloudShade(studio: Studio, k: number) {
  if (k <= 0) return;
  const { c, lighting } = studio;
  const front = FRAME.width * (-EDGE + (1 + EDGE) * k);
  const shade = c.createLinearGradient(
    front,
    0,
    front + EDGE * FRAME.width,
    FRAME.height * 0.2,
  );
  shade.addColorStop(0, css(SHADE));
  shade.addColorStop(1, "#ffffff");
  lighting.shade(c, shade, [...flamesOf(studio), ...beadsOf(studio)]);
}
