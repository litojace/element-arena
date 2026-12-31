/** In the page: which drawing everybody's eyes are in the frames of one shot, in
 *  their order; none outside the kitchen. For check-eyes.mts. */
import type { EyesDrawn } from "../../../continuity/eye-flashes";
import type { FontUrls } from "../../../engine/fonts";
import { theOpenShot } from "./open-shots";

export async function eyesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<EyesDrawn[]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.eyes(t) ?? {});
}
