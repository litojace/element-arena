/** In the page: the still of each shot. For draw-stills.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { openScene } from "../clips/open-scene";
import { KITCHEN_SHOTS } from "./all";
import { OUTSIDE_STILLS } from "./outside-kitchen";

export const stagedShots = () =>
  [
    ...Object.keys(OUTSIDE_STILLS).map(Number),
    ...KITCHEN_SHOTS.map(({ shot }) => shot),
  ].sort((a, b) => a - b);
export async function drawStill(fonts: FontUrls, number: number) {
  const outside = OUTSIDE_STILLS[number];
  if (outside)
    return {
      url: (await outside(fonts)).toDataURL("image/jpeg", 0.92),
      faults: [],
    };
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  if (!shot)
    throw new Error(
      `Shot ${number} is not staged: ${stagedShots().join(", ")}`,
    );
  return (await openScene(fonts, shot)).frame(shot.still);
}
