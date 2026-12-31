import { VOLTKIT_SHEET } from "../../sounds/skills/voltkit";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Voltkit: bright chirps, sparks and thunder; "bip-bip", a fourth up. */
export const VOLTKIT_SOUNDS: ChampionSounds = {
  champion: "voltkit",
  sheet: VOLTKIT_SHEET,
  skills: {
    // "Tsip!"
    "spark-dart": {
      cast: { clips: ["dart-1", "dart-2", "dart-3"], db: LEVEL.basic },
    },
    // "TZEW", and "bip-bip!" when it catches somebody. Wherever it lands, it
    // sticks in the floor and splits, quietly.
    "static-lance": {
      cast: { clips: ["lance"], db: LEVEL.skill },
      shots: {
        hit: { clips: ["lance-hit-1", "lance-hit-2"], db: LEVEL.landing },
        land: { clips: ["lance-stand-1", "lance-stand-2"], db: -22 },
      },
    },
    // Clink; the wire hums for as long as the rod stands; a zap each time
    // somebody crosses it; the current runs out.
    "lightning-rod": {
      cast: { clips: ["rod-plant"], db: LEVEL.skill },
      bed: {
        clip: "rod-hum",
        db: LEVEL.bed,
        while: "zone",
        rise: 0.15,
        fall: 0.12,
      },
      shots: {
        hit: { clips: ["rod-zap-1", "rod-zap-2", "rod-zap-3"], db: -17 },
      },
      end: { clips: ["rod-out"], db: LEVEL.end },
    },
    // Pop! Air under the wings until they fold.
    "static-glide": {
      cast: { clips: ["glide-pop"], db: LEVEL.skill },
      bed: {
        clip: "glide-air",
        db: LEVEL.bed,
        while: "glide",
        rise: 0.2,
        fall: 0.2,
      },
      end: { clips: ["glide-fold"], db: LEVEL.end },
    },
    // Static climbs, the sky opens, thunder rolls under four bolts, away.
    thunderstorm: {
      windUp: { clips: ["storm-call"], db: LEVEL.windUp },
      cast: { clips: ["storm-open"], db: -13 },
      bed: {
        clip: "storm-roll",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.4,
        fall: 0.15,
      },
      shots: {
        tick: {
          clips: ["bolt-1", "bolt-2", "bolt-3", "bolt-4"],
          db: LEVEL.ultimate,
          pick: "nth",
        },
      },
      end: { clips: ["storm-away"], db: LEVEL.end },
    },
  },
};
