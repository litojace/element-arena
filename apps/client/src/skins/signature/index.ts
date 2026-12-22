import type { DrawnEntrance } from "../raid-entrance-fx";
import { METEOR } from "./meteor";
import { NOVA } from "./nova";
import { SKY_CURTAIN } from "./sky-curtain";
import { SKYFALL } from "./skyfall";
import { STAR_TUNNEL } from "./star-tunnel";
import { SUPERNOVA } from "./supernova";
import { TIDAL_WHALE } from "./tidal-whale";
import type { DrawnVictory } from "./victory";

/**
 * The signature effects (docs/signature-effects.md): each a scene of its
 * own, drawn in a file of its own, with no particles and no rarity flourish
 * from the shared recipes. Keyed by the Look item that plays it.
 */
export const SIGNATURE_ENTRANCES: Record<string, DrawnEntrance> = {
  "galaxy-entrance": STAR_TUNNEL,
  "borealis-entrance": SKYFALL,
  "nova-entrance": NOVA,
};
export const SIGNATURE_VICTORIES: Record<string, DrawnVictory> = {
  "season-tide-victory": TIDAL_WHALE,
  "galaxy-victory": SUPERNOVA,
  "meteor-victory": METEOR,
  "borealis-victory": SKY_CURTAIN,
};
