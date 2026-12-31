/** In the page: what lies over what in the frames of one shot, in their order;
 *  none outside the kitchen. For check-over.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { Overlaps } from "../kitchen/over-each-other";
import { theOpenShot } from "./open-shots";
import { thingCalled } from "./staged";

export async function overlapsAt(
  fonts: FontUrls,
  number: number,
  times: readonly number[],
): Promise<Overlaps[]> {
  const scene = await theOpenShot(fonts, number);
  return times.map((t) => {
    const { loose = [], onThings = [], order = [] } = scene?.overlaps(t) ?? {};
    // (A thing that is picked up has another maker.)
    return {
      loose: loose.map(thingCalled),
      onThings: onThings.map((it) => ({
        ...it,
        ...{ shadow: thingCalled(it.shadow), on: thingCalled(it.on) },
      })),
      order: order.map((it) => ({
        ...it,
        ...{ behind: thingCalled(it.behind), before: thingCalled(it.before) },
      })),
    };
  });
}
