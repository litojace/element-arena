import type { DrawnEntrance } from "../raid-entrance-fx";
import { EMBER_BONFIRE } from "./ember-bonfire";
import { METEOR } from "./meteor";
import { NOVA } from "./nova";
import { PAPER_BOAT } from "./paper-boat";
import { SKY_CURTAIN } from "./sky-curtain";
import { SKYFALL } from "./skyfall";
import { STAR_POPCORN } from "./star-popcorn";
import { STAR_TRAIL } from "./star-trail";
import { STAR_TUNNEL } from "./star-tunnel";
import { SUPERNOVA } from "./supernova";
import { TIDAL_WHALE } from "./tidal-whale";
import { TRAILS_END } from "./trails-end";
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
  "trails-end-entrance": TRAILS_END,
  "season-tide-entrance": PAPER_BOAT,
  "season-aurora-entrance": STAR_TRAIL,
  "season-astral-entrance": STAR_POPCORN,
  "season-ember-entrance": EMBER_BONFIRE,
};
export const SIGNATURE_VICTORIES: Record<string, DrawnVictory> = {
  "season-tide-victory": TIDAL_WHALE,
  "galaxy-victory": SUPERNOVA,
  "meteor-victory": METEOR,
  "borealis-victory": SKY_CURTAIN,
};
