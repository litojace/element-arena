import { ONLY_RAISED } from "../champion-redesign/over-clothes";

/**
 * The layers that only lie over a raised arm (champion-redesign/over-clothes.ts),
 * by their pictures' keys: with both arms down the rig doesn't draw them, as it
 * doesn't an empty one (empty-art.ts).
 */
const onlyRaised = new Set<string>();

/** Notes whether the picture `svg` of `key` is one of them. */
export function noteOnlyRaised(key: string, svg: string) {
  if (svg.includes(ONLY_RAISED)) onlyRaised.add(key);
  else onlyRaised.delete(key);
}
export const isOnlyRaised = (key: string) => onlyRaised.has(key);
