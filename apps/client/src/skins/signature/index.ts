import type { DrawnEntrance } from "../raid-entrance-fx";
import { STAR_TUNNEL } from "./star-tunnel";
import { TIDAL_WHALE } from "./tidal-whale";
import type { DrawnVictory } from "./victory";

/**
 * The signature effects (docs/signature-effects.md): each a scene of its
 * own, drawn in a file of its own, with no particles and no rarity flourish
 * from the shared recipes. Keyed by the Look item that plays it.
 */
export const SIGNATURE_ENTRANCES: Record<string, DrawnEntrance> = {
  "galaxy-entrance": STAR_TUNNEL,
};
export const SIGNATURE_VICTORIES: Record<string, DrawnVictory> = {
  "season-tide-victory": TIDAL_WHALE,
};
