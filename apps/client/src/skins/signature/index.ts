import type { DrawnEntrance } from "../raid-entrance-fx";
import { AURORA_FOX } from "./aurora-fox";
import { ECLIPSE } from "./eclipse";
import { EMBER_BONFIRE } from "./ember-bonfire";
import { FIREBIRD } from "./firebird";
import { METEOR } from "./meteor";
import { NOVA } from "./nova";
import { OCTAVE_ENTRANCE } from "./octave";
import { PAPER_BOAT } from "./paper-boat";
import { SKY_CURTAIN } from "./sky-curtain";
import { SKYFALL } from "./skyfall";
import { STAR_POPCORN } from "./star-popcorn";
import { STAR_TRAIL } from "./star-trail";
import { STAR_TUNNEL } from "./star-tunnel";
import { STAR_WHEEL } from "./star-wheel";
import { SUPERNOVA } from "./supernova";
import { THREE_FALLS } from "./three-falls";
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
  "octave-entrance": OCTAVE_ENTRANCE,
  "season-tide-entrance": PAPER_BOAT,
  "season-aurora-entrance": STAR_TRAIL,
  "season-astral-entrance": STAR_POPCORN,
  "season-ember-entrance": EMBER_BONFIRE,
};
export const SIGNATURE_VICTORIES: Record<string, DrawnVictory> = {
  "eclipse-finale": ECLIPSE,
  "meteor-finale": THREE_FALLS,
  "season-tide-victory": TIDAL_WHALE,
  "season-ember-victory": FIREBIRD,
  "season-aurora-victory": AURORA_FOX,
  "season-astral-victory": STAR_WHEEL,
  "galaxy-victory": SUPERNOVA,
  "meteor-victory": METEOR,
  "borealis-victory": SKY_CURTAIN,
};
