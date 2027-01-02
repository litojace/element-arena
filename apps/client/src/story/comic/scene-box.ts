/** A frame-wide box over a scene's picture, for what has its place in it
 *  (rain-nodes.ts, loop-nodes.ts). */
import { el } from "./panel-nodes";
import { FRAME } from "./scenery/vale-frame";

export const percent = (part: number, of: number) =>
  `${((100 * part) / of).toFixed(2)}%`;

export function sceneBox(className: string) {
  const box = el("div", `sc-scene is-centre ${className}`, {
    "aspect-ratio": `${FRAME.w} / ${FRAME.h}`,
  });
  box.setAttribute("aria-hidden", "true");
  return box;
}
