/** In the page: where every figure's lines are in the frames of one shot, in
 *  their order; none outside the kitchen. For
 *  check-trembles.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { LineSpot } from "../../../engine/measure-tremble";
import { openScene } from "../clips/open-scene";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { MOTIONS } from "./motions";
import { played } from "./played";

const scenes = new Map<number, ReturnType<typeof open>>();
async function open(fonts: FontUrls, number: number) {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  return (
    shot && openScene(fonts, played(shot, theShot(number), MOTIONS[number]))
  );
}
export async function linesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<LineSpot[][]> {
  if (!scenes.has(number)) scenes.set(number, open(fonts, number));
  const scene = await scenes.get(number)!;
  return times.map((t) => scene?.lines(t) ?? []);
}
