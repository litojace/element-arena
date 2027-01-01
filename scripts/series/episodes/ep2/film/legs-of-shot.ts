/** In the page: the line round each soft leg in the frames of one shot, in
 *  their order; none outside the kitchen. For check-leg-lines.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { Studio } from "../../../engine/studio";
import { theOpenShot } from "./open-shots";

export type DrawnLegLine = Studio["legLines"][number];
export async function legLinesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<DrawnLegLine[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.legLines(t) ?? []);
}
