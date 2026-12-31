import { LUMOTH_SHEET } from "../../sounds/skills/lumoth";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Lumoth: soft wings, small bells; a twinkling major third. */
export const LUMOTH_SOUNDS: ChampionSounds = {
  champion: "lumoth",
  sheet: LUMOTH_SHEET,
  skills: {
    // One small star.
    glint: {
      cast: { clips: ["glint-1", "glint-2", "glint-3"], db: LEVEL.basic },
    },
    // A flap, and a sparkle for each of the five motes; each goes up in a
    // puff where it lands.
    "wing-dust": {
      cast: { clips: ["dust-flap"], db: LEVEL.skill },
      shots: {
        land: {
          clips: ["dust-puff-1", "dust-puff-2", "dust-puff-3"],
          db: LEVEL.landing - 11,
        },
      },
    },
    // "Pwing!"
    "eyespot-flash": {
      cast: { clips: ["eye-pwing"], db: LEVEL.skill },
    },
    // A paper lantern unfolds and the motif lights it; a warm flutter while
    // it is lit; it dims.
    kindle: {
      cast: { clips: ["kindle-light"], db: LEVEL.skill },
      bed: {
        clip: "kindle-flutter",
        db: LEVEL.bed - 3,
        while: "empower",
        rise: 0.4,
        fall: 0.2,
      },
      end: { clips: ["kindle-dim"], db: LEVEL.end },
    },
    // Wings beat faster; a glow opens; it hums, drawing them in; the bloom.
    "radiant-flare": {
      windUp: { clips: ["flare-flutter"], db: LEVEL.windUp },
      cast: { clips: ["flare-open"], db: LEVEL.ultimate },
      bed: {
        clip: "flare-lantern",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.3,
        fall: 0.06,
      },
      shots: { burst: { clips: ["flare-tear"], db: LEVEL.ultimate + 2 } },
    },
  },
};
