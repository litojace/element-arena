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
/** How far below its boss's feet the picture's middle is (world units). */
const MIDDLE = -40;
/** One that dives comes up among its party, further down. */
const DIVES = 70;
/** Two beats of the raid song, then a bar: when a shot's blows land (s). */
const BLOW = (2 * beatFrames("raid")) / FPS;
const NEXT_BLOW = (6 * beatFrames("raid")) / FPS;

/** The party strikes as the shot opens and after each blow, in one volley. */
const VOLLEYS = [0, BLOW + 0.4];
const LONG_VOLLEYS = [0, BLOW + 0.6, NEXT_BLOW + 0.4];

type Raid = {
  name: string;
  /** The take chosen by eye. */
  seed?: number;
  boss: RaidBossId;
  attacks: BossAttack["kind"][];
  cue: Omit<BossCue, "attacks">;
  /** World units the picture is high; 600 unless its boss needs more. */
  high?: number;
  /** How far below its boss the picture's middle is, if not MIDDLE. */
  middle?: number;
  /** Where the party stands from its boss, if not ROUND_IT. */
  party?: typeof ROUND_IT;
  /** Its blow falls on the first hero, who steps out of it this way (from the
   * boss). */
  dodge?: [x: number, y: number];
  /** When the party strikes (s), if not VOLLEYS. */
  volleys?: number[];
  leaves?: Scene["leaves"];
  /** They stand where they start till a warning moves them. */
  waits?: true;
};
/** The bosses by their players' names; ids are the old ones (raid-roster.ts). */
const RAIDS: Raid[] = [
  {
    name: "cragmuff",
    seed: 37,
    boss: "grumblecrag",
    attacks: ["slam", "debris"],
    cue: { stands: [1230, 400], facesUs: true },
  },
  {
    name: "tidelotl",
    seed: 1,
    boss: "tidewyrm",
    attacks: ["dive"],
    cue: { stands: [800, 380], facesUs: true, travels: true },
    // It comes up between them: two behind it, two in front.
    party: [
      [10, 150],
      [-118, 6],
      [118, 6],
      [-95, 215],
    ],
    dodge: [70, 240],
  },
  {
    name: "inkpurr",
    seed: 9,
    boss: "gloomshade",
    attacks: ["pulse"],
    cue: { stands: [800, 400], facesUs: true },
  },
  {
    name: "snoozaku",
    seed: 42,
    boss: "somnara",
    attacks: ["falling-stars"],
    cue: { stands: [800, 400], facesUs: true },
    // Its stars fall in a ring round the first hero, two of them on friends
    // in front, who run; the last one sees it late.
    high: 760,
    middle: 125,
    party: [
      [0, 150],
      [-88, 318],
      [142, 312],
      [158, 75],
    ],
    waits: true,
    // One blow, as its wide-eyed look after the stars ends.
    volleys: [BLOW + 0.58],
    leaves: { p2: 0.7, p3: 1.3, p4: 0.95 },
  },
  {
    name: "prismell",
    seed: 21,
    boss: "prismatail",
    attacks: ["shield"],
    cue: { stands: [1120, 440] },
    // It has no wind-up to look at: the party fills the wait.
    volleys: [0.25, BLOW + 0.4],
    // Clear of its long tail.
    party: [
      [20, 150],
      [-102, 85],
      [118, 118],
      [-78, 158],
    ],
  },
  {
    name: "storm-twins",
    seed: 20,
    high: 690,
    boss: "storm-twins",
    attacks: ["thunderclap"],
    cue: { stands: [800, 400] },
  },
  {
    name: "lumiwick",
    seed: 13,
    boss: "emberwing",
    attacks: ["scorched-earth", "flame-ring"],
    cue: { stands: [1250, 400], facesUs: true },
  },
];
function raidScene({
  seed,
  boss,
  attacks,
  cue,
  high = 600,
  party = ROUND_IT,
  dodge,
  volleys,
  leaves,
  waits,
  middle = cue.travels ? DIVES : MIDDLE,
}: Raid): Scene {
  const [x, y] = cue.stands;
  return {
    seed,
    battle: {
      kind: "raid",
      boss,
      level: "easy",
      fighters: PARTY,
      floors: PARTY.map(() => 0.5),
      starts: party.map(([dx, dy]) => [x + dx, y + dy]),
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
    volleys: volleys ?? (attacks.length > 1 ? LONG_VOLLEYS : VOLLEYS),
    leaves,
    ...(waits && { opens: { steps: 60, fire: 0 } }),
    ...(dodge && {
      opens: { steps: 0.1, fire: -1 },
      homes: { me: [x + dodge[0], y + dodge[1]] },
    }),
    roam: 90,
    camera: {
      closest: high,
      widest: high,
      over: [x, y + middle],
    },
    ultNames: false,
  };
}

/**
 * Reel 2's cover: the ram's stomp, the four friends standing still between its
 * slabs, which the game draws see-through over whoever is under one.
 */
const COVER: Scene = {
  ...raidScene({
    ...RAIDS[0],
    attacks: ["slam"],
    party: [
      [15, 108],
      [-97, 33],
      [102, 60],
      [-62, 112],
    ],
  }),
  seconds: 2.4,
  volleys: [],
  roam: 0,
  opens: { steps: 60, fire: 60 },
};

/** By film: raid-cragmuff and so on. */
export const RAID_SCENES: Record<string, Scene> = {
  "raid-cover": COVER,
  ...Object.fromEntries(
    RAIDS.map((raid) => [`raid-${raid.name}`, raidScene(raid)]),
  ),
};
