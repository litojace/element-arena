// How each boss holds itself for its poster, told to the battle's own rig
// (cut.ts), and which of its parts give light: the painter leaves those bright
// where the rest takes the scene's light.
import type { CutOrder } from "../boss-redesign/page/cut-boss";
import type { HeldLumiwick } from "./page/hold-lumiwick";
import type { HeldTwin } from "./page/hold-twin";

export interface PosterPose extends Omit<CutOrder, "reshape"> {
  /** The names of its parts that shine by themselves. */
  shines: string;
  /** The names of the only parts to cut, or of those to leave out. */
  only?: string;
  without?: string;
  /** The names of its parts whose outline must be evened out (page/even-edge.ts). */
  uneven?: string;
  /** Lumiwick only: the face it puts on, and what its ribbons do. */
  puts?: HeldLumiwick;
  /** A Storm Twin only: where its cords, its face and its cap go. */
  held?: HeldTwin;
  /** Cragmuff, Prismell and Tidelotl: how far down on their feet the poster looks, in degrees. */
  seen?: number;
}
/** 7 times the battle's size: larger than any poster shows a boss. */
const FINER = 2.4;
const TWINS = {
  boss: "storm-twins",
  design: "2.0",
  finer: FINER,
  shines: "^(veins|zap)",
} as const;
const INKPURR = {
  boss: "gloomshade",
  design: "2.0",
  finer: FINER,
  shines: "^moon",
  unseen: 0.04,
  shown: "_0(_|$)|^(moon$|bead|puddle|run|drop)",
} as const;
/** Asleep, and snoring so hard that its cradle rocks. */
const SNOOZAKU = {
  boss: "somnara",
  design: "2.0",
  shines: "^lamp",
  unseen: 0.04,
  cue: {
    turn: -35,
    clock: 0.6,
    reduced: true,
    windKind: "whale-song",
    windup: 1,
  },
} as const;
/** One of the dreams out of its net, as large as if it were a boss. */
const dream = (name: string, turn: number, view: number): PosterPose => ({
  ...SNOOZAKU,
  finer: 3,
  cue: { ...SNOOZAKU.cue, turn },
  shown: `^${name}_${view}$`,
  only: `^${name}`,
});
/** The poster paints the water it stands in. */
const TIDELOTL = {
  boss: "tidewyrm",
  design: "2.0",
  finer: FINER,
  shines: "^pearl",
  unseen: 0.15,
  without: "^(moat|eddy|drop)",
  uneven: "^(leg|hind|claw|thumb)_",
  seen: 3,
} as const;
/** What it shows in a view, its left side the mirror of the facing across. */
const kingShows = (view: number, across: number) =>
  `^(castle_${view}_calm|(body|head|mouth)_${view}|pearl_${view}$|tower_[${view}${across}]_whole|(leg|hind|claw|thumb)_[${view}${across}]|spade_[${view}${across}]$|upper|fore|cloth)`;
/** Its first chapter: every tower stands, and it is very pleased with that. */
const PROUD = { clock: 0.6, reduced: true, phase: 1, windup: 1 };
/** The breath before Twin Rush: brows down, teeth set, cords drawn in. */
const ABOUT_TO_RUSH = { windKind: "twin-rush", windup: 0.9 };

const LUMIWICK = {
  boss: "emberwing",
  design: "2.0",
  finer: FINER,
  shines: "^(coals|fire|heart)",
  shown:
    "^(cloth|eyes|mouth)_[01]_|^(hold|trail|mallow|fire|pennant)_|^(coals|bowl|chain|eyelet|cap|heart)$",
} as const;
/** Its ribbons, flag and fire on the move. */
const ALIVE = { reduced: false, lavish: true };

export const POSES: Record<string, PosterPose> = {
  cragmuff: {
    boss: "grumblecrag",
    design: "2.0",
    finer: FINER,
    shines: "^gem",
    shown:
      "^(bodyR|leg|head|tuft|flap|ear)_1(_|$)|^(horns[BF]|crown)_1_1$|^eyes_1_fierce|^mouth_1_roar|^gem",
    unseen: 0.04,
    // The top of his slam, before he comes down. The rig still lays the parts of
    // its roar: hold-cragmuff.ts paints the stern face on them.
    cue: {
      turn: 35,
      clock: 0.6,
      reduced: true,
      slam: 0.95,
      pose: { expr: "fierce", mouth: "roar" },
    },
    seen: 7,
  },
  // Up out of his pot with both paws, about to blow your lanterns out.
  // Up over his rim right at us, his paws hooked on it.
  inkpurr: {
    ...INKPURR,
    cue: { turn: 0, clock: 0.6, reduced: true },
  },
  // Both claws up, its wave called in: the spade is its baton.
  tidelotl: {
    ...TIDELOTL,
    shown: kingShows(1, 7),
    cue: { ...PROUD, turn: 35, windKind: "wave" },
  },
  prismell: {
    boss: "prismatail",
    design: "2.0",
    finer: FINER,
    shines: "^heart",
    shown: "_1(_|$)|^heart",
    cue: { turn: 35, clock: 0.4, reduced: false },
    seen: 9,
  },
  // Its marshmallow is done to a turn: held up into the crater's heat.
  "lumiwick-toasts": {
    ...LUMIWICK,
    cue: { turn: 35, clock: 5, ...ALIVE },
    puts: {
      expr: "adore",
      mouth: "smirk",
      arms: "rest",
      fire: -90,
      up: -90,
      flagBack: true,
    },
  },
  // Reaching right over us for the fire.
  "lumiwick-reaches": {
    ...LUMIWICK,
    cue: { turn: -35, clock: 1, ...ALIVE },
    puts: {
      expr: "idle",
      mouth: "grin",
      arms: "sweep",
      fire: 180,
      up: 180,
      flagBack: true,
    },
  },
  // Thrown up by the blast, and loving it.
  "lumiwick-rides": {
    ...LUMIWICK,
    cue: { turn: 0, clock: 1, ...ALIVE },
    puts: { expr: "adore", mouth: "grin", arms: "up", fire: -90, up: -90 },
  },
  fizz: { ...TWINS, cue: { twin: 0, turn: 30, clock: 1, ...ABOUT_TO_RUSH } },
  crackle: {
    ...TWINS,
    cue: { twin: 1, turn: -30, clock: 1, ...ABOUT_TO_RUSH },
  },
  // The same two for the tall picture: more upright, so the arch is narrow.
  "fizz-steep": {
    ...TWINS,
    cue: { twin: 0, turn: 24, clock: 1 },
    held: {
      leans: 30,
      cords: [
        [-118, -10],
        [52, -14],
        [130, 10],
        [112, 8],
      ],
      face: { turn: 14, roll: -8, tip: 12 },
      look: { look: "glare", mouth: "open" },
      cap: 14,
    },
  },
  "crackle-steep": {
    ...TWINS,
    cue: { twin: 1, turn: -24, clock: 1 },
    held: {
      leans: -28,
      cords: [
        [112, -10],
        [-66, 0],
        [78, 8],
        [54, 8],
      ],
      face: { turn: -14, roll: 8, tip: 20 },
      look: { look: "annoyed", mouth: "pout" },
      cap: -16,
    },
  },
  snoozaku: {
    ...SNOOZAKU,
    finer: FINER,
    shown:
      "^(moon|horn|cap|lamp|eyes|mouth)_1(_|$)|^cloud[BF]_1_calm|^net_1_.*_1$|^bob$",
    without: "^(sheep|fish|boat|zed|star|lampglow)",
  },
  "dream-sheep": dream("sheep", 35, 1),
  "dream-fish": dream("fish", 0, 0),
  "dream-boat": dream("boat", 0, 0),
};
