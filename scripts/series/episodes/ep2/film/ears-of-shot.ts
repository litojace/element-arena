/** In the page: the ears and horns off their heads in the frames of one shot,
 *  in their order; none outside the kitchen. For check-ears.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { theOpenShot } from "./open-shots";

export async function earsAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<string[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.ears(t) ?? []);
}
