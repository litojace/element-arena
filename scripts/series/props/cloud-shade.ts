/** A cloud goes before the sun: its shade comes over the whole picture from
 *  one side, soft at its edge, and stays. */
import type { Rgb } from "../engine/light";
import { FRAME } from "../engine/camera";

/** A third darker, and colder. */
const SHADE: Rgb = [0.56, 0.66, 0.84];
/** How wide its soft edge is, in frame widths. */
const EDGE = 1.6;

const css = (of: Rgb) => `rgb(${of.map((v) => Math.round(255 * v)).join(" ")})`;

/** `k`: how far it has come, 0 to 1. */
export function drawCloudShade(c: CanvasRenderingContext2D, k: number) {
  if (k <= 0) return;
  const front = FRAME.width * (-EDGE + (1 + EDGE) * k);
  const shade = c.createLinearGradient(
    front,
    0,
    front + EDGE * FRAME.width,
    FRAME.height * 0.2,
  );
  shade.addColorStop(0, css(SHADE));
  shade.addColorStop(1, "#ffffff");
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = shade;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  c.restore();
}
