/** In the page: where every figure's lines are in the frames of one shot, in
 *  their order; none outside the kitchen. For
 *  check-trembles.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { LineSpot } from "../../../engine/measure-tremble";
import { theOpenShot } from "./open-shots";

export async function linesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<LineSpot[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.lines(t) ?? []);
}
