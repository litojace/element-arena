// How each boss holds itself for its poster, told to the battle's own rig
// (cut.ts), and which of its parts give light: the painter leaves those bright
// where the rest takes the scene's light.
import type { CutOrder } from "../boss-redesign/page/cut-boss";
import type { HeldLumiwick } from "./page/hold-lumiwick";
import type { HeldUmbrella } from "./page/hold-umbrella";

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
  /** A Storm Twin only: the face it puts on. */
  held?: HeldUmbrella;
  /** Cragmuff, Prismell, Tidelotl and Inkpurr: how far down on their feet, or his pool, the poster looks, in degrees. */
  seen?: number;
}
/** 7 times the battle's size: larger than any poster shows a boss. */
const FINER = 2.4;
const TWINS = {
  boss: "storm-twins",
  design: "2.0",
  finer: FINER,
  shines: "^(veins|ring)",
  // The poster paints the puddle, the drops and the current.
  without: "^(puddle|drop|fly|spark)",
  shown:
    "^(fz|ck)_(cloth_own_1_calm$|inside_own_1$|pole_1$|ring$|rod$|(eyes|mouth)_1_)|^wire_straight$",
  unseen: 0.04,
} as const;
const INKPURR = {
  boss: "gloomshade",
  design: "2.0",
  finer: FINER,
  shines: "^moon",
  unseen: 0.04,
  shown: "_0(_|$)|^(moon$|bead|puddle|run|drop)",
  seen: 15,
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
      "^(bodyR|leg|head|tuft|flap|ear)_1(_|$)|^(horns[BF]|crown)_1_1$|^eyes_1_glare|^mouth_1_sneer|^gem",
    unseen: 0.04,
    // The top of his slam, before he comes down. The rig still lays the parts of
    // a roar's body; his face stays shut and stern.
    cue: {
      turn: 35,
      clock: 0.6,
      reduced: true,
      slam: 0.95,
      pose: { expr: "glare", mouth: "sneer" },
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
  lumiwick: {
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
  // The show-off, and the grump who has had enough of it.
  fizz: {
    ...TWINS,
    cue: { twin: 0, turn: 30, clock: 1 },
    held: { look: "glare", mouth: "roar" },
  },
  crackle: {
    ...TWINS,
    cue: { twin: 1, turn: -30, clock: 1 },
    held: { look: "glare", mouth: "pout" },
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
