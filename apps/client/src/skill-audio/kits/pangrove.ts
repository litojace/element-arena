import { PANGROVE_SHEET } from "../../sounds/skills/pangrove";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Pangrove: leaves, wooden scales, digging; two knocks on a wood block. */
export const PANGROVE_SOUNDS: ChampionSounds = {
  champion: "pangrove",
  sheet: PANGROVE_SHEET,
  skills: {
    // A leafy swipe, a knock of scales.
    "scale-swipe": {
      cast: { clips: ["scale-1", "scale-2", "scale-3"], db: LEVEL.basic },
    },
    // "Thwip!", and a zip as long as the pull.
    "tongue-grapple": {
      cast: { clips: ["tongue-thwip"], db: LEVEL.skill },
    },
    // The motif, then every scale at once; they stick where they land.
    "scale-shrapnel": {
      cast: { clips: ["shrapnel"], db: LEVEL.skill },
      shots: {
        land: {
          clips: ["plate-stick-1", "plate-stick-2", "plate-stick-3"],
          db: LEVEL.landing - 9,
        },
      },
    },
    // Nose first into the dirt; a muffled shuffle under the floor; up it
    // bursts.
    tunnel: {
      cast: { clips: ["tunnel-dive"], db: LEVEL.skill },
      bed: {
        clip: "tunnel-shuffle",
        db: LEVEL.bed + 3,
        while: "burrow",
        rise: 0.12,
        fall: 0.05,
      },
      shots: { burst: { clips: ["tunnel-burst"], db: LEVEL.landing } },
    },
    // The motif, and every leaf takes off; they whirl round it; a slice for
    // each blow; one last gust.
    "leaf-storm": {
      cast: { clips: ["storm-go"], db: LEVEL.ultimate },
      bed: {
        clip: "storm-whirl",
        db: LEVEL.ultimateBed,
        while: "cyclone",
        rise: 0.3,
        fall: 0.06,
      },
      shots: {
        hit: {
          clips: ["storm-slice-1", "storm-slice-2", "storm-slice-3"],
          db: LEVEL.pulse + 1,
        },
        burst: { clips: ["storm-gust"], db: LEVEL.ultimate - 1 },
      },
    },
  },
};
