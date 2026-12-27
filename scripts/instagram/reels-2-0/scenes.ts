/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { CHAMPION_FIGHTS } from "./champion-fights";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { RAID_FIGHTS } from "./raid-fights";
import { RAID_SCENES } from "./raid-scenes";
import type { Scene } from "./scene";
import { scripted } from "./scripted";
import { TIDELOTL_REEL } from "./tidelotl-reel";

/** The slot of Sunbara's flash of light (characters.ts). */
const DAYBREAK = 2;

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
  },
  // Its last shot: three friends, every one easy to tell. The octopus calls up
  // its kraken and throws the bunny at a rock; they trade a few blows; the sun
  // has the last word.
  "roster-brawl": scripted({
    on: { arena: "sandstorm-canyon", ffa: true },
    seconds: 3.6,
    // Early: the canyon's lower wind still sleeps, and its upper one blows above
    // the picture.
    warm: 40,
    blow: 0.99,
    path: [[0, 790, 567, 600]],
    actors: [
      {
        name: "inkling",
        champion: "shadopus",
        starts: [800, 485],
        acts: [
          { at: -1, look: [800, 900] },
          { at: 0.22, cast: ULT_SLOT, aim: [850, 820] },
          { at: 1.27, run: [800, 535] },
          { at: 1.52, strike: "p2" },
          { at: 1.82, strike: null },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [690, 660],
        acts: [
          { at: -1, look: [800, 440] },
          { at: 1.17, run: [770, 635] },
          { at: 1.57, strike: "me" },
          { at: 1.92, strike: null },
          { at: 2.47, cast: DAYBREAK, aim: [770, 900] },
        ],
      },
      {
        name: "pebble",
        champion: "astrabun",
        starts: [820, 620],
        acts: [
          { at: -1, look: [800, 440] },
          { at: 1.72, run: [852, 690] },
          { at: 1.92, strike: "p2" },
          { at: 2.32, strike: null },
        ],
      },
    ],
  }),
  ...RAID_SCENES,
  ...RAID_FIGHTS,
  ...CRAGMUFF_REEL,
  ...TIDELOTL_REEL,
  ...CHAMPION_FIGHTS,
};
