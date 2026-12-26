import type { DrawnEntrance } from "../raid-entrance-fx";
import { GOLDEN_BUFFALO } from "./golden-buffalo";
import { SKY_CANNON } from "./sky-cannon";
import { SUN_PYRAMID } from "./sun-pyramid";

/**
 * The entrances Legendary collections bring with their skins, drawn as scenes
 * (docs/signature-effects.md), by collection. Like their victories
 * (legend-victories/) they play where the fighter wears none of its own
 * (own-scene.ts), under its name and health bar. A collection not here yet
 * lands with its small mark at the feet (legend-moments/, `land`).
 */
export const LEGEND_ENTRANCES = {
  "hon-viet": GOLDEN_BUFFALO,
  "sky-pirates": SKY_CANNON,
  "sun-dynasty": SUN_PYRAMID,
} satisfies Record<string, DrawnEntrance>;
export type LegendEntrance = keyof typeof LEGEND_ENTRANCES;
/** The scene a skin arrives with, if it brings one (`voltkit-hon-viet`). */
export function skinEntrance(skin?: string | null): LegendEntrance | undefined {
  const collection = skin?.slice(skin.indexOf("-") + 1);
  return collection && Object.hasOwn(LEGEND_ENTRANCES, collection)
    ? (collection as LegendEntrance)
    : undefined;
}
