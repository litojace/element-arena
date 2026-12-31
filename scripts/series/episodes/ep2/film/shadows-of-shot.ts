/** In the page: every shadow in the frames of one shot, in their order; none
 *  outside the kitchen. For check-footing.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { SeenShadow } from "../kitchen/shadows-seen";
import { theOpenShot } from "./open-shots";

export async function shadowsAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<SeenShadow[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.shadows(t) ?? []);
}
