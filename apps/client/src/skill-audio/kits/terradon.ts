import { TERRADON_SHEET } from "../../sounds/skills/terradon";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Terradon: rock, shell knocks, a snore; "bom-bom". */
export const TERRADON_SOUNDS: ChampionSounds = {
  champion: "terradon",
  sheet: TERRADON_SHEET,
  skills: {
    // A dull thud and a pinch of gravel.
    "boulder-swipe": {
      cast: { clips: ["swipe-1", "swipe-2", "swipe-3"], db: LEVEL.basic },
    },
    // "Tok"; the shell spins over stone for as long as it slides; "tok" off
    // each wall, and into somebody.
    "shell-ricochet": {
      cast: { clips: ["shell-shoot"], db: LEVEL.skill },
      bed: {
        clip: "shell-spin",
        db: LEVEL.bed + 5,
        while: "rush",
        rise: 0.04,
        fall: 0.06,
      },
      shots: {
        bounce: {
          clips: ["shell-bounce-1", "shell-bounce-2"],
          db: LEVEL.landing - 2,
        },
        hit: { clips: ["shell-knock"], db: LEVEL.landing },
      },
    },
    // A snug "clunk"; it snores while it is tucked in; blows knock on the
    // shell; it bursts out in dust.
    "shell-up": {
      cast: { clips: ["tuck-clunk"], db: LEVEL.skill },
      bed: {
        clip: "tuck-snore",
        db: LEVEL.bed + 1,
        while: "shell",
        rise: 0.15,
        fall: 0.06,
      },
      shots: {
        guard: { clips: ["shell-bounce-1", "shell-bounce-2"], db: LEVEL.pulse },
        burst: { clips: ["tuck-burst"], db: LEVEL.landing },
      },
    },
    // The ground cracks; it grumbles; a thud for each shock; pebbles settle.
    aftershock: {
      cast: { clips: ["quake-crack"], db: LEVEL.skill + 1 },
      bed: {
        clip: "quake-grumble",
        db: LEVEL.bed - 1,
        while: "zone",
        rise: 0.3,
        fall: 0.15,
      },
      shots: {
        tick: {
          clips: ["quake-shock-1", "quake-shock-2", "quake-shock-3"],
          db: LEVEL.pulse + 2,
        },
      },
      end: { clips: ["quake-settle"], db: LEVEL.end },
    },
    // "BOM-BOM", and a yawn; it breathes, slow, while it is a mountain;
    // whoever it walks into; it sits down.
    "mountain-wake": {
      cast: { clips: ["wake-rise"], db: LEVEL.ultimate },
      bed: {
        clip: "wake-breath",
        db: LEVEL.ultimateBed,
        while: "giant",
        rise: 0.6,
        fall: 0.2,
      },
      shots: {
        hit: { clips: ["wake-trample-1", "wake-trample-2"], db: LEVEL.landing },
      },
      end: { clips: ["wake-sit"], db: LEVEL.end + 2 },
    },
  },
};
