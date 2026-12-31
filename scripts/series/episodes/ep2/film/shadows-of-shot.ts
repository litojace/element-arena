/** In the page: every shadow in the frames of one shot, in their order; none
 *  outside the kitchen. For check-footing.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { SeenShadow } from "../kitchen/shadows-seen";
import { theOpenShot } from "./open-shots";
import type { Footing } from "../cast/footing";
import { thingCalled } from "./staged";

export async function shadowsAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<SeenShadow[][]> {
  const scene = await theOpenShot(fonts, number);
  // (A thing that is picked up, or turns over, has another maker.)
  return times.map((t) =>
    (scene?.shadows(t) ?? []).map((it) => ({
      ...it,
      whose: thingCalled(it.whose),
    })),
  );
}
/** And how everybody stands on the ground in them. */
export async function footingAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<Footing[][]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => scene?.footing(t) ?? []);
}
