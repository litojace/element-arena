import type { DrawnVictory } from "../signature/victory";
import { PAPER_FLAGS } from "./paper-flags";
import { LANTERN_DRAGON } from "./lantern-dragon";
import { SILK_DRAGON } from "./silk-dragon";
import { SKY_SHIP } from "./sky-ship";
import { STAR_SHELLS } from "./star-shells";
import { TREASURE_CHEST } from "./treasure-chest";
import { WILLOW_RAIN } from "./willow-rain";

import { DIR_B as __DIR_B__ } from "../zz-direction";
/**
 * The victories Legendary collections bring with their skins, drawn as
 * scenes (docs/signature-effects.md), by collection. They play with the
 * victory the winner wears, so each keeps close to the fighter, and under the
 * winner's own name and health bar: `CEILING` above the floor, in effect
 * units, whoever wins (tests/unit/legend-victories.test.ts).
 */
export const LEGEND_VICTORIES = {
  "stars-stripes": STAR_SHELLS,
  "wa-no-kokoro": WILLOW_RAIN,
  "alma-mexicana": PAPER_FLAGS,
  "sky-pirates": __DIR_B__ ? SKY_SHIP : TREASURE_CHEST,
  "hua-yun": __DIR_B__ ? LANTERN_DRAGON : SILK_DRAGON,
} satisfies Record<string, DrawnVictory>;
export type LegendVictory = keyof typeof LEGEND_VICTORIES;
/** The scene a skin wins with, if it brings one (`voltkit-stars-stripes`). */
export function skinVictory(skin?: string | null): LegendVictory | undefined {
  const collection = skin?.slice(skin.indexOf("-") + 1);
  return collection && Object.hasOwn(LEGEND_VICTORIES, collection)
    ? (collection as LegendVictory)
    : undefined;
}
export const CEILING = 116;
