import type { DrawnEntrance } from "../raid-entrance-fx";
import { AURORA_FOX } from "./aurora-fox";
import { BALLOONS_UP } from "./balloons";
import { CLOCK_TOWER } from "./clock-tower";
import { CRACKER_STRINGS } from "./cracker-strings";
import { CRESCENT_BOW } from "./crescent-bow";
import { DISCO } from "./disco";
import { ECLIPSE } from "./eclipse";
import { EMBER_BONFIRE } from "./ember-bonfire";
import { FEATHER_FALL } from "./feather-fall";
import { FIREBIRD } from "./firebird";
import { FIREWORKS } from "./fireworks";
import { FLOWER_SHOWER } from "./flower-shower";
import { HIGH_FIVE } from "./high-five";
import { LEVEL_UP } from "./level-up";
import { METEOR } from "./meteor";
import { NOVA } from "./nova";
import { PAPER_BOAT } from "./paper-boat";
import { PORTAL_DOOR } from "./portal-door";
import { RAINBOW_FAN } from "./rainbow-fan";
import { ROCKSLIDE } from "./rockslide";
import { SKY_CURTAIN } from "./sky-curtain";
import { SKYFALL } from "./skyfall";
import { SNOW_GLOBE } from "./snow-globe";
import { SNOW_WHIRL } from "./snow-whirl";
import { SPLASHDOWN } from "./splashdown";
import { STAR_POPCORN } from "./star-popcorn";
import { STAR_TRAIL } from "./star-trail";
import { STAR_TUNNEL } from "./star-tunnel";
import { STAR_WHEEL } from "./star-wheel";
import { SUPERNOVA } from "./supernova";
import { SWEET_DREAMS } from "./sweet-dreams";
import { THREE_FALLS } from "./three-falls";
import { TIDAL_WHALE } from "./tidal-whale";
import { TRAILS_END } from "./trails-end";
import { TROPHY } from "./trophy";
import { TWIN_SPARK } from "./twin-spark";
import { WIND_UP_KEY } from "./wind-up-key";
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
  "portal-entrance": PORTAL_DOOR,
  "festival-entrance": CRACKER_STRINGS,
  "winter-entrance": SNOW_WHIRL,
  "steamworks-entrance": WIND_UP_KEY,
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
  "crescent-bow": CRESCENT_BOW,
  "feather-fall": FEATHER_FALL,
  "rainbow-fan": RAINBOW_FAN,
  "rockslide-flex": ROCKSLIDE,
  splashdown: SPLASHDOWN,
  "sweet-dreams": SWEET_DREAMS,
  "twin-spark": TWIN_SPARK,
  "festival-victory": FIREWORKS,
  "garden-victory": FLOWER_SHOWER,
  "steamworks-victory": CLOCK_TOWER,
  "trophy-victory": TROPHY,
  "balloon-victory": BALLOONS_UP,
  "disco-victory": DISCO,
  "retro-victory": LEVEL_UP,
  "winter-victory": SNOW_GLOBE,
  "high-five-finale": HIGH_FIVE,
};
