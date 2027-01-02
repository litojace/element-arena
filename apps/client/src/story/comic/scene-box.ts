/** A frame-wide box over a scene's picture, for what has its place in it
 *  (rain-nodes.ts, loop-nodes.ts). */
import { el } from "./panel-nodes";
import { FRAME } from "./scenery/vale-frame";

export const percent = (part: number, of: number) =>
  `${((100 * part) / of).toFixed(2)}%`;

/** `anchor`: as the picture it lies over is anchored (ScenePiece.anchor). */
export function sceneBox(
  className: string,
  anchor: "centre" | "left" = "centre",
) {
  const box = el("div", `sc-scene is-${anchor} ${className}`, {
    "aspect-ratio": `${FRAME.w} / ${FRAME.h}`,
  });
  box.setAttribute("aria-hidden", "true");
  return box;
}
