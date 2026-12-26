import type { DrawnEntrance } from "../raid-entrance-fx";
import { GOLDEN_BUFFALO } from "./golden-buffalo";
import { HERO_LOOP } from "./hero-loop";
import { MAGPIE_BRIDGE } from "./magpie-bridge";
import { PARASOL_DANCE } from "./parasol-dance";
import { SKY_CANNON } from "./sky-cannon";
import { RED_CARPET } from "./red-carpet";
import { SKIRT_DANCE } from "./skirt-dance";
import { SUN_PYRAMID } from "./sun-pyramid";
import { SWORD_RIDE } from "./sword-ride";

/**
 * The entrances Legendary collections bring with their skins, drawn as scenes
 * (docs/signature-effects.md), by collection. Like their victories
 * (legend-victories/) they play where the fighter wears none of its own
 * (own-scene.ts), under its name and health bar. Where the scene is out, the
 * collection's small mark at the feet stands in (legend-moments/, `land`).
 */
export const LEGEND_ENTRANCES = {
  "alma-mexicana": SKIRT_DANCE,
  arirang: MAGPIE_BRIDGE,
  "hon-viet": GOLDEN_BUFFALO,
  "hua-yun": SWORD_RIDE,
  "nova-vanguard": HERO_LOOP,
  "sky-pirates": SKY_CANNON,
  "stars-stripes": RED_CARPET,
  "sun-dynasty": SUN_PYRAMID,
  "wa-no-kokoro": PARASOL_DANCE,
} satisfies Record<string, DrawnEntrance>;
export type LegendEntrance = keyof typeof LEGEND_ENTRANCES;
/** The scene a skin arrives with, if it brings one (`voltkit-hon-viet`). */
export function skinEntrance(skin?: string | null): LegendEntrance | undefined {
  const collection = skin?.slice(skin.indexOf("-") + 1);
  return collection && Object.hasOwn(LEGEND_ENTRANCES, collection)
    ? (collection as LegendEntrance)
    : undefined;
}
