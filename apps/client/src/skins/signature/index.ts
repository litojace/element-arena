import type { DrawnEntrance } from "../raid-entrance-fx";
import type { DrawnVictory } from "./victory";
import { ARCADE_CABINET } from "./arcade-cabinet";
import { AURORA_FOX } from "./aurora-fox";
import { BALLOONS_UP } from "./balloons";
import { CAKE } from "./cake";
import { CLOCK_TOWER } from "./clock-tower";
import { CRACKER_STRINGS } from "./cracker-strings";
import { CRESCENT_BOW } from "./crescent-bow";
import { DISCO } from "./disco";
import { ECLIPSE } from "./eclipse";
import { EMBER_BONFIRE } from "./ember-bonfire";
import { FEATHER_FALL } from "./feather-fall";
import { FEATHER_LANTERN } from "./feather-lantern";
import { FIREBIRD } from "./firebird";
import { FIREWORKS } from "./fireworks";
import { FLOWER_BUD } from "./flower-bud";
import { FLOWER_SHOWER } from "./flower-shower";
import { GIFT_BOX } from "./gift-box";
import { GOING_UP } from "./going-up";
import { HALL_OF_FAME } from "./hall-of-fame";
import { HIGH_FIVE } from "./high-five";
import { HONOR_GUARD } from "./honor-guard";
import { LEVEL_UP } from "./level-up";
import { METEOR } from "./meteor";
import { NOVA } from "./nova";
import { OCTAVE_ENTRANCE } from "./octave";
import { PAPER_BOAT } from "./paper-boat";
import { PORTAL_DOOR } from "./portal-door";
import { PRISM_FAN } from "./prism-fan";
import { RAINBOW_FAN } from "./rainbow-fan";
import { ROCKSLIDE } from "./rockslide";
import { SAND_CASTLE } from "./sand-castle";
import { SEA_SUNSET } from "./sea-sunset";
import { SKY_CURTAIN } from "./sky-curtain";
import { SKYFALL } from "./skyfall";
import { SLEEPY_CLOUD } from "./sleepy-cloud";
import { SMOKE_BOMB } from "./smoke-bomb";
import { SNOW_GLOBE } from "./snow-globe";
import { SNOW_WHIRL } from "./snow-whirl";
import { SOAP_BUBBLE } from "./soap-bubble";
import { SPLASHDOWN } from "./splashdown";
import { STAR_COMET } from "./star-comet";
import { STAR_POPCORN } from "./star-popcorn";
import { STAR_TRAIL } from "./star-trail";
import { STAR_TUNNEL } from "./star-tunnel";
import { STAR_WHEEL } from "./star-wheel";
import { STONE_HAND } from "./stone-hand";
import { SUMMIT } from "./summit";
import { SUPERNOVA } from "./supernova";
import { SWEET_DREAMS } from "./sweet-dreams";
import { THREE_FALLS } from "./three-falls";
import { THUNDER_ROPE } from "./thunder-rope";
import { TIDAL_WHALE } from "./tidal-whale";
import { TRAILS_END } from "./trails-end";
import { TROPHY } from "./trophy";
import { TWIN_SPARK } from "./twin-spark";
import { WATER_CROWN } from "./water-crown";
import { WIND_UP_KEY } from "./wind-up-key";
import { WINNERS_PODIUM } from "./winners-podium";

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
  "portal-entrance": PORTAL_DOOR,
  "festival-entrance": CRACKER_STRINGS,
  "winter-entrance": SNOW_WHIRL,
  "steamworks-entrance": WIND_UP_KEY,
  "candy-entrance": GIFT_BOX,
  "retro-entrance": ARCADE_CABINET,
  "garden-entrance": FLOWER_BUD,
  "seaside-entrance": SAND_CASTLE,
  "bubble-entrance": SOAP_BUBBLE,
  "smoke-entrance": SMOKE_BOMB,
  "comet-arrival": STAR_COMET,
  sunburst: PRISM_FAN,
  firefall: FEATHER_LANTERN,
  mountainborn: STONE_HAND,
  riptide: WATER_CROWN,
  "lightning-strike": THUNDER_ROPE,
  dreamdrift: SLEEPY_CLOUD,
  "spire-going-up-entrance": GOING_UP,
  // Achievements (packages/shared/src/achievements/items.ts).
  "winners-podium-entrance": WINNERS_PODIUM,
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
  "candy-victory": CAKE,
  "seaside-victory": SEA_SUNSET,
  "spire-honor-guard-victory": HONOR_GUARD,
  "spire-summit-victory": SUMMIT,
  // Achievements.
  "hall-of-fame-victory": HALL_OF_FAME,
};
