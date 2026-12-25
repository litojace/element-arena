/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import type { Battle } from "../../app-store/preview/battle-sim";
import { beatFrames } from "./beats";
import type { BossAttack, BossCue } from "./boss";
import { FPS } from "./plan";

export type Scene = {
  /** The bots' seed, once a take is chosen by eye; cast.ts tries many without. */
  seed?: number;
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Frames of play before filming (the art loads, the bots close in). */
  warm: number;
  /** A cue below 0 s falls in the warm-up: a slow skill lands in the picture. */
  cues: [seconds: number, seat: string, slot: number][];
  /** A raid boss's attacks in the shot (boss.ts). */
  boss?: BossCue;
  /** Each fighter keeps near where it starts (leash.ts). */
  leashed?: true;
  /** The fighters only use their basic attack: the boss's own art leads. */
  basicsOnly?: true;
  /** A fighter's hit the shot is about, and when it must land (s). */
  lands?: { ability: string; from: number; to: number };
  /** The world height the picture shows, at the closest and the widest. */
  camera: {
    closest: number;
    widest: number;
    /** Whom it keeps in the middle (default the whole party). */
    follow?: "boss";
  };
  /** Whether ultimates' names show: only where they stand clear of every face. */
  ultNames: boolean;
};

/** The same four small friends in every raid: close fighters, four colours. */
const PARTY: Battle["fighters"] = [
  ["pip", "astrabun"],
  ["sprout", "pangrove"],
  ["biscuit", "sunbara"],
  ["pebble", "wombolder"],
];
/** Where they stand round the boss as the fight opens (world units from it). */
const ROUND_IT = [
  [10, 175],
  [-102, 85],
  [102, 85],
  [-75, 195],
];
/** Two beats of the raid song, then a bar: when a shot's blows land (s). */
const BLOW = (2 * beatFrames("raid")) / FPS;
const NEXT_BLOW = (6 * beatFrames("raid")) / FPS;

type Raid = {
  name: string;
  /** The take chosen by eye. */
  seed: number;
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
    seed: 78,
    boss: "grumblecrag",
    attacks: ["slam", "debris"],
    cue: { stands: [1230, 400], facesUs: true },
  },
  {
    name: "tidelotl",
    seed: 107,
    boss: "tidewyrm",
    attacks: ["dive"],
    cue: { stands: [800, 380], facesUs: true, travels: true },
  },
  {
    name: "inkpurr",
    seed: 88,
    boss: "gloomshade",
    attacks: ["pulse"],
    cue: { stands: [800, 400], facesUs: true },
  },
  {
    name: "snoozaku",
    seed: 16,
    boss: "somnara",
    attacks: ["falling-stars"],
    cue: { stands: [800, 400], facesUs: true },
  },
  {
    name: "prismell",
    seed: 150,

    boss: "prismatail",
    attacks: ["shield"],
    cue: { stands: [1085, 440] },
  },
  {
    name: "storm-twins",
    seed: 128,
    high: 690,
    boss: "storm-twins",
    attacks: ["thunderclap"],
    cue: { stands: [800, 400] },
  },
  {
    name: "lumiwick",
    seed: 105,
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
    leashed: true,
    camera: { closest: high, widest: high, follow: "boss" },
    ultNames: false,
  };
}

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
  // Reel 2: four small friends against each raid boss's own attack.
  ...Object.fromEntries(
    RAIDS.map((raid) => [`raid-${raid.name}`, raidScene(raid)]),
  ),
};
