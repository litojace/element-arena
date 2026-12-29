/** In the page: the still of each shot. For draw-stills.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { openScene } from "../clips/open-scene";
import { KITCHEN_SHOTS } from "./all";

export const stagedShots = () => KITCHEN_SHOTS.map(({ shot }) => shot);
export async function drawStill(fonts: FontUrls, number: number) {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  if (!shot)
    throw new Error(
      `Shot ${number} is not staged: ${stagedShots().join(", ")}`,
    );
  return (await openScene(fonts, shot)).frame(shot.still);
}
