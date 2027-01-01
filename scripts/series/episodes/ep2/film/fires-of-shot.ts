/** In the page: the fires that are held or thrown in the frames of one shot, in
 *  their order; none outside the kitchen. For check-fires.mts. */
import type { FireSeen } from "../../../continuity/fire-jumps";
import type { Over } from "../../../continuity/order-swaps";
import type { FontUrls } from "../../../engine/fonts";
import { theOpenShot } from "./open-shots";
import { thingCalled } from "./staged";

export interface Fires {
  fires: FireSeen[];
  order: Over[];
}
export async function firesAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<Fires[]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => {
    const { fires = [], order = [] } = scene?.fires(t) ?? {};
    // (Held and thrown, it has two makers.)
    return {
      fires: fires.map((it) => ({ ...it, whose: thingCalled(it.whose) })),
      order: order.map((it) => ({
        ...it,
        ...{ behind: thingCalled(it.behind), before: thingCalled(it.before) },
      })),
    };
  });
}
