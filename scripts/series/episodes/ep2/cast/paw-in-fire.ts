/** The paw that holds a burning nut, before the flame: without it the flame
 *  hides the paw, and the nut hangs in the air. Its arm goes on into the
 *  fire. */
import { newCanvas } from "../../../engine/paint";

/** In cm round the nut: whole so far out, gone there. Its place: lower than
 *  the nut, where the paw is. */
const SEEN = { whole: 7, gone: 12.5, lower: 5 } as const;

/** Its paw, to draw with the nut at (0, 0), in cm. */
export type HeldBy = (c: CanvasRenderingContext2D) => void;

/** @param arm the arm alone, on its sheet
 *  @param nut where the nut's middle is on that sheet, in its dots
 *  @param dots how many of them are a cm */
export function pawInFire(
  arm: CanvasImageSource,
  nut: { x: number; y: number },
  dots: number,
): HeldBy {
  const reach = (SEEN.gone + SEEN.lower) * dots,
    { canvas, c } = newCanvas(2 * reach, 2 * reach),
    middle = { x: reach, y: reach + SEEN.lower * dots };
  c.drawImage(arm, reach - nut.x, reach - nut.y);
  const fades = c.createRadialGradient(
    ...([middle.x, middle.y, SEEN.whole * dots] as const),
    ...([middle.x, middle.y, SEEN.gone * dots] as const),
  );
  fades.addColorStop(0, "#000");
  fades.addColorStop(1, "transparent");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = fades;
  c.fillRect(0, 0, 2 * reach, 2 * reach);
  const half = reach / dots;
  return (on) => on.drawImage(canvas, -half, -half, 2 * half, 2 * half);
}
