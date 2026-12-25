/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { CHAMPION_SCENES } from "./champion-scenes";
import { RAID_SCENES } from "./raid-scenes";
import type { Scene } from "./scene";

export const SCENES: Record<string, Scene> = {
  // Reel 1's opening: a bunny with a mallet drops a moon on a tortoise.
  "roster-duel": {
    seed: 222,
    battle: {
      kind: "pvp",
      mode: "duel",
      arena: "classic",
      fighters: [
        ["moonpie_", "astrabun"],
        ["tofu_tank", "terradon"],
      ],
      floors: [0.4, 0.4],
      starts: [
        [800, 660],
        [800, 380],
      ],
    },
    seconds: 3.2,
    warm: 75,
    cues: [[-1, "me", ULT_SLOT]],
    lands: { ability: "full-moon", from: 0.35, to: 0.8 },
    camera: { closest: 390, widest: 510 },
    ultNames: true,
  },
  // Its last shot: three friends, every one easy to tell, and an octopus calls
  // up its kraken round them. Easy bots: four, or Hard ones, are a white heap.
  "roster-brawl": {
    seed: 14,
    battle: {
      kind: "pvp",
      mode: "ffa",
      arena: "classic",
      level: "easy",
      fighters: [
        ["inkling", "shadopus"],
        ["biscuit", "sunbara"],
        ["pebble", "astrabun"],
      ],
      floors: [0.5, 0.4, 0.4],
      starts: [
        [800, 560],
        [730, 450],
        [870, 450],
      ],
    },
    seconds: 2.6,
    warm: 20,
    cues: [[-0.2, "me", ULT_SLOT]],
    lands: { ability: "kraken-grasp", from: 0.2, to: 0.7 },
    camera: { closest: 420, widest: 600 },
    ultNames: false,
  },
  ...RAID_SCENES,
  ...CHAMPION_SCENES,
};
