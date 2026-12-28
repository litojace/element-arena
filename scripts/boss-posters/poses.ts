// How each boss holds itself for its poster, told to the battle's own rig
// (cut.ts), and which of its parts give light: the painter leaves those bright
// where the rest takes the scene's light.
import type { CutOrder } from "../boss-redesign/page/cut-boss";
import type { HeldTwin } from "./page/hold-twin";
import type { CragmuffHold } from "./page/hold-cragmuff";
import type { CatHold } from "./page/hold-inkpurr";

export interface PosterPose extends Omit<CutOrder, "reshape"> {
  /** The names of its parts that shine by themselves. */
  shines: string;
  /** The names of the only parts to cut, or of those to leave out. */
  only?: string;
  without?: string;
  /** A Storm Twin only: where its cords, its face and its cap go. */
  held?: HeldTwin;
  /** Cragmuff and Prismell: how far down on their feet the poster looks, in degrees. */
  seen?: number;
  /** Cragmuff: how he differs from his rig. */
  ram?: CragmuffHold;
  /** Inkpurr: how he differs from his rig. */
  cat?: CatHold;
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
  shown: "_1(_|$)|^(moon$|bead|puddle|run|drop)",
} as const;
/** Both paws thrown up. */
const PAWS_UP = {
  turn: 35,
  clock: 0.6,
  reduced: true,
  windKind: "hands",
  windup: 0.75,
};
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
/** The breath before Twin Rush: brows down, teeth set, cords drawn in. */
const ABOUT_TO_RUSH = { windKind: "twin-rush", windup: 0.9 };

export const POSES: Record<string, PosterPose> = {
  cragmuff: {
    boss: "grumblecrag",
    design: "2.0",
    finer: FINER,
    shines: "^gem",
    shown:
      "^(bodyR|leg|head|tuft|flap|ear)_1(_|$)|^(horns[BF]|crown)_1_1$|^eyes_1_fierce|^mouth_1_roar|^gem",
    unseen: 0.04,
    // The top of his slam, before he comes down: furious, and funny with it, with
    // no pointed tooth (owner, 27 December).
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
  inkpurr: {
    ...INKPURR,
    cue: PAWS_UP,
    cat: {
      look: "glare",
      mouth: "o",
      blows: true,
      // His far paw is thrown wide of his head.
      arms: { L: { as: "up", elbow: [98, 119, 48], paw: [118, 170, 78] } },
    },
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
  lumiwick: {
    boss: "emberwing",
    design: "2.0",
    finer: FINER,
    shines: "^(coals|fire|heart)",
    shown:
      "^(cloth|eyes|mouth)_1_|^(hold|trail|mallow|fire|pennant)_|^(coals|bowl|chain|eyelet|cap|heart)$",
    // Its marshmallow is done to a turn: held up to be admired.
    cue: { turn: 35, clock: 5, reduced: false, lavish: true },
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
  // Seen from ahead, its hammock off its horns: the poster casts it.
  "snoozaku-cast": {
    ...SNOOZAKU,
    finer: FINER,
    cue: { ...SNOOZAKU.cue, turn: 0 },
    shown: "^(moon|cap|lamp|eyes|mouth)_0(_|$)|^cloud[BF]_0_calm|^bob$",
    without: "^(sheep|fish|boat|zed|star|lampglow|net)",
  },
  "dream-sheep": dream("sheep", 35, 1),
  "dream-fish": dream("fish", 0, 0),
  "dream-boat": dream("boat", 0, 0),
};
// Drafts: his poster with the stern head, reared up and with all hooves down.
POSES["cragmuff-stern"] = { ...POSES.cragmuff, ram: { stern: true } };
POSES["cragmuff-planted"] = {
  ...POSES.cragmuff,
  shown:
    "^(body|legs4|head|tuft|flap|ear)_1(_|$)|^(horns[BF]|crown)_1_1$|^eyes_1_fierce|^mouth_1_roar|^gem",
  cue: {
    turn: 35,
    clock: 0.6,
    reduced: true,
    pose: { expr: "fierce", mouth: "roar" },
  },
  ram: { stern: true, planted: true },
};
// Drafts: four more pictures of Inkpurr to choose from.
Object.assign(POSES, {
  // Poured long out of his pot after the moon: he, and the pot, cut apart.
  "ink-hunt": {
    ...INKPURR,
    // His long body, painted whole, has to fit one page.
    finer: 2.1,
    cue: PAWS_UP,
    cat: {
      look: "wide",
      mouth: "grin",
      arms: {
        L: { as: "up", elbow: [118, 140, 60], paw: [196, 196, 96] },
        R: { as: "up", elbow: [84, 96, 50], paw: [128, 92, 60] },
      },
      poured: [
        [0, 120, 46],
        [-44, 72, 37],
        [-112, 28, 30],
        [-196, 6, 26],
        [-276, -22, 27],
        [-326, -70, 30],
        [-344, -112, 31],
      ],
    },
    only: "^(body|ear|paw|eyes|mouth|whisker|lid)",
  },
  "ink-hunt-pot": {
    ...INKPURR,
    // His long body, painted whole, has to fit one page.
    finer: 2.1,
    cue: PAWS_UP,
    cat: { look: "wide", mouth: "grin" },
    only: "^(pot|tail|moon|rising)",
  },
  // Up over his rim right at us, his paws hooked on it.
  "ink-stalk": {
    ...INKPURR,
    shown: "_0(_|$)|^(moon$|bead|puddle|run|drop)",
    cue: { turn: 0, clock: 0.6, reduced: true },
    cat: { look: "glare", mouth: "smirk" },
  },
  "ink-ride": {
    ...INKPURR,
    cue: PAWS_UP,
    cat: {
      look: "wide",
      mouth: "grin",
      arms: {
        L: { as: "up", elbow: [102, 124, 40], paw: [150, 156, 60] },
        R: { as: "up", elbow: [100, 122, 20], paw: [138, 172, 20] },
      },
    },
    without: "^puddle",
  },
  "ink-paint": {
    ...INKPURR,
    cue: PAWS_UP,
    cat: {
      look: "idle",
      mouth: "grin",
      arms: { L: { as: "up", elbow: [98, 116, 48], paw: [140, 138, 90] } },
    },
  },
} satisfies Record<string, PosterPose>);
