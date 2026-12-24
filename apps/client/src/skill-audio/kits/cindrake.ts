import { CINDRAKE_SHEET } from "../../sounds/skills/cindrake";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Cindrake: hot snaps, lava blorps and sizzle; "ta-DA", a fifth up. */
export const CINDRAKE_SOUNDS: ChampionSounds = {
  champion: "cindrake",
  sheet: CINDRAKE_SHEET,
  skills: {
    // A dry crack and a spit of sparks.
    "cinder-snap": {
      cast: { clips: ["snap-1", "snap-2", "snap-3"], db: LEVEL.basic },
    },
    // "Fwash!"; it roars while the breath lasts, a puff for each burn; it
    // sucks shut.
    "crest-flare": {
      cast: { clips: ["flare"], db: LEVEL.skill },
      bed: {
        clip: "flare-roar",
        db: LEVEL.bed + 4,
        while: "breath",
        rise: 0.05,
        fall: 0.06,
      },
      shots: {
        hit: {
          clips: ["flare-puff-1", "flare-puff-2", "flare-puff-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["flare-shut"], db: LEVEL.end },
    },
    // "Hup!", then "SPLORCH" where it lands.
    "magma-leap": {
      cast: { clips: ["leap"], db: LEVEL.skill },
      shots: { burst: { clips: ["leap-land"], db: LEVEL.landing } },
    },
    // The ground splits; lava simmers, a spit with each pulse; it cools.
    "heat-cracks": {
      cast: { clips: ["cracks-open"], db: LEVEL.skill },
      bed: {
        clip: "cracks-simmer",
        db: LEVEL.bed,
        while: "zone",
        rise: 0.15,
        fall: 0.12,
      },
      shots: {
        tick: {
          clips: ["cracks-spit-1", "cracks-spit-2", "cracks-spit-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["cracks-cool"], db: LEVEL.end },
    },
    // An inhale; "FWOOOM" and the motif; it roars, a thump with each burn;
    // it gutters out.
    "sunfire-pillar": {
      windUp: { clips: ["pillar-inhale"], db: LEVEL.windUp },
      cast: { clips: ["pillar-rise"], db: LEVEL.ultimate },
      bed: {
        clip: "pillar-roar",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.3,
        fall: 0.15,
      },
      shots: {
        tick: {
          clips: ["pillar-thump-1", "pillar-thump-2", "pillar-thump-3"],
          db: LEVEL.pulse + 3,
        },
      },
      end: { clips: ["pillar-out"], db: LEVEL.end },
    },
  },
};
