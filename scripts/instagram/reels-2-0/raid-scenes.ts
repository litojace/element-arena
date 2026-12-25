/** Reel 2's fights: four small friends against each raid boss's own attack. */
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import type { Battle } from "../../app-store/preview/battle-sim";
import { beatFrames } from "./beats";
import type { BossAttack, BossCue } from "./boss";
import { FPS } from "./plan";
import type { Scene } from "./scene";

/** The same four small friends in every raid: close fighters, four colours. */
const PARTY: Battle["fighters"] = [
  ["pip", "astrabun"],
  ["sprout", "pangrove"],
  ["biscuit", "sunbara"],
  ["pebble", "wombolder"],
];
/** Where they stand round the boss as the fight opens (world units from it). */
const ROUND_IT = [
  [10, 150],
  [-102, 85],
  [102, 85],
  [-78, 158],
];
/** How far over its boss's feet the picture's middle is (world units). */
const ABOVE = 40;
const BELOW = 70;
/** Where the hero it comes up under steps out to, from its home. */
const ASIDE = [70, 240];
/** Two beats of the raid song, then a bar: when a shot's blows land (s). */
const BLOW = (2 * beatFrames("raid")) / FPS;
const NEXT_BLOW = (6 * beatFrames("raid")) / FPS;

type Raid = {
  name: string;
  /** The take chosen by eye. */
  seed?: number;
  boss: RaidBossId;
  attacks: BossAttack["kind"][];
  cue: Omit<BossCue, "attacks">;
  /** World units the picture is high; 600 unless its boss needs more. */
  high?: number;
};
/** The bosses by their players' names; ids are the old ones (raid-roster.ts). */
const RAIDS: Raid[] = [
  {
    name: "cragmuff",
    boss: "grumblecrag",
    attacks: ["slam", "debris"],
    cue: { stands: [1230, 400], facesUs: true },
  },
  {
    name: "tidelotl",
    boss: "tidewyrm",
    attacks: ["dive"],
    cue: { stands: [800, 380], facesUs: true, travels: true },
  },
  {
    name: "inkpurr",
    boss: "gloomshade",
    attacks: ["pulse"],
    cue: { stands: [800, 400], facesUs: true },
  },
  {
    name: "snoozaku",
    boss: "somnara",
    attacks: ["falling-stars"],
    cue: { stands: [800, 400], facesUs: true },
  },
  {
    name: "prismell",
    boss: "prismatail",
    attacks: ["shield"],
    cue: { stands: [1120, 440] },
  },
  {
    name: "storm-twins",
    high: 690,
    boss: "storm-twins",
    attacks: ["thunderclap"],
    cue: { stands: [800, 400] },
  },
  {
    name: "lumiwick",
    boss: "emberwing",
    attacks: ["ember-rain", "flame-ring"],
    cue: { stands: [1250, 400], facesUs: true },
  },
];
function raidScene({ seed, boss, attacks, cue, high = 600 }: Raid): Scene {
  const [x, y] = cue.stands;
  return {
    seed,
    battle: {
      kind: "raid",
      boss,
      level: "easy",
      fighters: PARTY,
      floors: PARTY.map(() => 0.5),
      starts: ROUND_IT.map(([dx, dy]) => [x + dx, y + dy]),
    },
    // A shot of two attacks stays twice as long.
    seconds: attacks.length > 1 ? 3.7 : 2,
    warm: 50,
    cues: [],
    boss: {
      ...cue,
      attacks: attacks.map((kind, i) => ({
        kind,
        lands: i ? NEXT_BLOW : BLOW,
      })),
    },
    basicsOnly: true,
    // One that dives marks the hero below it, who then steps out of its way.
    ...(cue.travels && {
      opens: { steps: 0.1, fire: -1 },
      homes: { me: [x + ASIDE[0], y + ASIDE[1]] },
    }),
    roam: 90,
    camera: {
      closest: high,
      widest: high,
      // One that dives comes up among its party, further down.
      over: [x, y + (cue.travels ? BELOW : -ABOVE)],
    },
    ultNames: false,
  };
}

/** By film: raid-cragmuff and so on. */
export const RAID_SCENES: Record<string, Scene> = Object.fromEntries(
  RAIDS.map((raid) => [`raid-${raid.name}`, raidScene(raid)]),
);
