/** In the page: how far the long lines of the room are off in the frames of one
 *  shot; none outside the kitchen. For check-room-lines.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { OffLine } from "../kitchen/off-their-lines";
import { theOpenShot } from "./open-shots";

export async function offLinesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<OffLine[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.offLines(t) ?? []);
}
