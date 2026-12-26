import { HALCYRA_SHEET } from "../../sounds/skills/halcyra";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Halcyra: whistling quills, a line drawn tight; "kee-kee". */
export const HALCYRA_SOUNDS: ChampionSounds = {
  champion: "halcyra",
  sheet: HALCYRA_SHEET,
  skills: {
    // A feather past the ear.
    "aura-quill": {
      cast: { clips: ["quill-1", "quill-2", "quill-3"], db: LEVEL.basic },
    },
    // "Thwip"; its nib chips where it lands, and "thwack" if it pins
    // somebody: the leash rings.
    "pinning-quill": {
      cast: { clips: ["pin-thwip"], db: LEVEL.skill },
      shots: {
        hit: { clips: ["pin-thwack"], db: LEVEL.landing },
        land: { clips: ["pin-chip-1", "pin-chip-2"], db: LEVEL.landing - 8 },
      },
    },
    // A line, narrowing; a crack and a zing, and the glass breaks.
    "focus-shot": {
      windUp: { clips: ["focus-aim"], db: LEVEL.windUp },
      cast: { clips: ["focus-crack"], db: LEVEL.skill },
    },
    // A shimmer backwards, and "kee-kee" where she lands.
    "halcyon-rewind": {
      cast: { clips: ["rewind"], db: LEVEL.skill },
    },
    // "Kee-kee" and a line drawn tight, a moment of nothing; it pierces the
    // court.
    "skyline-lance": {
      windUp: { clips: ["lance-draw"], db: LEVEL.windUp },
      cast: { clips: ["lance-pierce"], db: LEVEL.ultimate },
    },
  },
};
