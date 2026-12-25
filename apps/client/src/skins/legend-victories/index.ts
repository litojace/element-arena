import type { DrawnVictory } from "../signature/victory";
import { PAPER_FLAGS } from "./paper-flags";
import { SILK_DRAGON } from "./silk-dragon";
import { SKY_SHIP } from "./sky-ship";
import { STAR_SHELLS } from "./star-shells";
import { WILLOW_RAIN } from "./willow-rain";
import { WATER_PAVILION } from "./water-pavilion";
import { WINGED_SUN } from "./winged-sun";
import { HERO_CREST } from "./hero-crest";
import { MAEDEUP } from "./maedeup";

/**
 * The victories Legendary collections bring with their skins, drawn as
 * scenes (docs/signature-effects.md), by collection. They play where the
 * winner wears no victory (own-scene.ts), each close to the fighter and under
 * the winner's own name and health bar: `CEILING` above the floor, in effect
 * units, whoever wins (tests/unit/legend-victories.test.ts).
 */
export const LEGEND_VICTORIES = {
  "stars-stripes": STAR_SHELLS,
  "wa-no-kokoro": WILLOW_RAIN,
  "alma-mexicana": PAPER_FLAGS,
  "sky-pirates": SKY_SHIP,
  "hua-yun": SILK_DRAGON,
  "hon-viet": WATER_PAVILION,
  "sun-dynasty": WINGED_SUN,
  "nova-vanguard": HERO_CREST,
  arirang: MAEDEUP,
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
