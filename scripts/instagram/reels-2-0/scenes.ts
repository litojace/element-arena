/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { CHAMPION_FIGHTS } from "./champion-fights";
import { CHAMPION_SCENES } from "./champion-scenes";
import { COURT_SCENES } from "./court-scenes";
import { ROULETTE_SCENES } from "./roulette-scenes";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { RAID_FIGHTS } from "./raid-fights";
import { RAID_SCENES } from "./raid-scenes";
import type { Scene } from "./scene";

export const SCENES: Record<string, Scene> = {
  // Reel 1's opening: a bunny with a mallet drops a moon on a tortoise.
  "roster-duel": {
    // In most others a pond splashes the tanuki across the court: a pop.
    seed: 42,
    battle: {
      kind: "pvp",
      mode: "duel",
      arena: "tide-pools",
      fighters: [
        ["moonpie_", "astrabun"],
        ["tofu_tank", "terradon"],
      ],
      floors: [0.4, 0.4],
      starts: [
        // Clear floor all round: a court's block would stop the crash, and
        // stand in front of the moon.
        [800, 600],
        [800, 390],
      ],
    },
    seconds: 3.2,
    roam: 90,
    warm: 75,
    // The tortoise answers at once: its Aftershock shakes the ground.
    cues: [
      [0, "me", ULT_SLOT],
      [1.2, "p2", 2],
    ],
    basicsOnly: true,
    opens: { steps: 1, fire: 0 },
    lands: { ability: "full-moon", from: 0.35, to: 0.8 },
    camera: { closest: 390, widest: 510 },
    ultNames: true,
  },
  // Its last shot: three friends, every one easy to tell, and an octopus calls
  // up its kraken round them. Easy bots: four, or Hard ones, are a white heap.
  "roster-brawl": {
    seed: 34,
    battle: {
      kind: "pvp",
      mode: "ffa",
      arena: "sandstorm-canyon",
      level: "easy",
      fighters: [
        ["inkling", "shadopus"],
        ["biscuit", "sunbara"],
        ["pebble", "astrabun"],
      ],
      floors: [0.5, 0.4, 0.4],
      starts: [
        [800, 600],
        [720, 500],
        [880, 500],
      ],
    },
    seconds: 2.6,
    roam: 60,
    warm: 50,
    // The sun has the last word, on the third beat.
    cues: [
      [-0.2, "me", ULT_SLOT],
      [1.2, "p2", 2],
    ],
    lands: { ability: "kraken-grasp", from: 0.2, to: 0.7 },
    camera: { closest: 420, widest: 600 },
    ultNames: false,
  },
  ...RAID_SCENES,
  ...RAID_FIGHTS,
  ...CHAMPION_SCENES,
  ...COURT_SCENES,
  ...ROULETTE_SCENES,
  ...CHAMPION_FIGHTS,
  ...CRAGMUFF_REEL,
};
