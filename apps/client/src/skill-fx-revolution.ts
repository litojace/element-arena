import { garden, gardenSnap, gardenWindup } from "./ultimate-fx/overgrowth";
import type { FxKit } from "./fx-kits";
import { CHESTNUT_STORM } from "./ultimate-fx/chestnut-storm";
import { RADIANT_FLARE } from "./ultimate-fx/radiant-flare";
import { RIPTIDE_WAVE } from "./ultimate-fx/riptide-wave";
import { THUNDERSTORM } from "./ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "./ultimate-fx/wraith-hunt";
/**
 * The skill revolution's ultimates (docs/skill-revolution.md), drawn in
 * ultimate-fx/. Every size comes from the ability
 * or the zone the server sent, so what players see is what can hit them.
 */

export const revolutionKit: FxKit = {
  zone: {
    "riptide-wave": RIPTIDE_WAVE.zone,
    thunderstorm: THUNDERSTORM.zone,
    "wraith-hunt": WRAITH_HUNT.zone,
    "radiant-flare": RADIANT_FLARE.lure,
    overgrowth: garden,
  },
  windup: {
    "riptide-wave": RIPTIDE_WAVE.windup,
    thunderstorm: THUNDERSTORM.windup,
    "wraith-hunt": WRAITH_HUNT.windup,
    "radiant-flare": RADIANT_FLARE.windup,
    "chestnut-storm": CHESTNUT_STORM.windup,
    overgrowth: gardenWindup,
  },
  cast: {
    "riptide-wave": RIPTIDE_WAVE.cast,
    thunderstorm: THUNDERSTORM.cast,
    "wraith-hunt": WRAITH_HUNT.cast,
    "radiant-flare": RADIANT_FLARE.cast,
  },
  impact: {
    "riptide-wave": RIPTIDE_WAVE.impact,
    "wraith-hunt": WRAITH_HUNT.impact,
    "radiant-flare": RADIANT_FLARE.burst,
    overgrowth: gardenSnap,
  },
  projectile: {},
  beam: {},
};
