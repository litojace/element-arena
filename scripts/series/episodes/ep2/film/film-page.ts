/** In the page: one shot of the film at a time, at any of its seconds. For
 *  draw-cut.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { openScene } from "../clips/open-scene";
import { timedShots } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { looksLost } from "./look-lost";
import { MOTIONS } from "./motions";
import { OUTSIDE } from "./outside";
import { played } from "./played";

interface Opened {
  frame(t: number): { url: string; faults: string[] };
}
export async function openShot(
  fonts: FontUrls,
  number: number,
): Promise<Opened> {
  const outside = await OUTSIDE[number]?.(fonts);
  if (outside)
    return {
      frame: (t) => ({
        ...{ url: outside(t).toDataURL("image/jpeg", 0.92), faults: [] },
      }),
    };
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number),
    timed = timedShots()[number - 1];
  if (!shot || !timed) throw new Error(`Shot ${number} is not staged`);
  const scene = await openScene(fonts, played(shot, timed, MOTIONS[number]));
  return {
    frame(t) {
      const { url, faults } = scene.frame(t);
      return { url, faults: [...faults, ...looksLost(scene.studio, number)] };
    },
  };
}
