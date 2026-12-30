/**
 * What a Reel's opening says, over which film, and how long it lasts (README.md
 * here), for opening.ts, which draws it. The champions' are with their Reels
 * (champion-reels.ts).
 */
import { token } from "../../tiktok/tokens";
import { FPS } from "./plan";

export type Opening = {
  /** The film it opens (OUT/raw/<film>.mp4), and the frame it opens it from,
   * if not its first. */
  film: string;
  from?: number;
  /** The mode, the place or the thing the Reel is about. */
  name: string;
  /** What you do there, in plain words: one or two short rows. */
  line: string[];
  /** Where our mark stands and how tall it is (px), if not just over the
   * name: inside Instagram's 4:5 crop and clear above its square one. `logo`
   * draws the game's logo as it is (wordmark.svg), its box this tall. */
  mark?: { top: number; height: number; logo?: boolean };
  /** Where its window stands and how tall it is (px), if not opening.ts's own:
   *  the name stands on it, so both make room for a bigger mark. */
  window?: { y: number; height: number };
  /** The Reel's colour, as its end card's. */
  colour: string;
  /** Which height of the film its window looks at (px; else FOCUS), or from
   *  which to which, in its first second. */
  focus?: number | [from: number, to: number];
};
export const KINDS = ["window", "banner"] as const;
export type Kind = (typeof KINDS)[number];

/** Read by now (s), and gone by then. */
export const HOLDS = 2;
export const GONE = 2.4;
/** How long an opening is, in frames, and the film it is drawn to. */
export const OPENING_FRAMES = Math.round(GONE * FPS) + 1;
export const openingFilm = (reel: string, kind: Kind = "window") =>
  `${reel}-opening-${kind}`;

export const OPENINGS: Record<string, Opening> = {
  "orb-2jan": {
    film: "orb-lost",
    name: "Orb Ball",
    line: ["4 bots, 2 goals.", "Jump in anytime."],
    focus: 712,
    colour: token("--pz-act"),
  },
  // The shot is in the air, and stopped on the line half a second in.
  "orb-tale": {
    film: "orb-save",
    name: "Orb Ball",
    line: ["4 bots, 2 goals.", "Jump in anytime."],
    focus: 712,
    colour: token("--pz-act"),
  },
  // A real match, from its first frame: a shot in the air.
  "orb-first": {
    film: "match-400884",
    name: "Orb Ball",
    line: ["Blue vs. red."],
    // From the shot in the air down to where the ball goes.
    focus: [620, 1290],
    colour: token("--pz-act"),
  },
  "orb-match": {
    film: "match-101976",
    name: "Orb Ball",
    line: ["Blue vs. red."],
    // From the shot in the air down to where the ball goes.
    focus: [620, 1100],
    colour: token("--pz-act"),
  },
  // Neck and neck to the line, in the window's first second.
  "boba-tale": {
    film: "boba-nose",
    name: "Volt Boba",
    line: ["Grab one free.", "Run 30% faster."],
    focus: 900,
    colour: token("--pz-act"),
  },
  "shower-9jan": {
    film: "shower-open",
    name: "Orb Shower",
    line: ["Orbs rain down.", "Go catch them."],
    focus: 770,
    colour: token("--pz-act"),
  },
  "courts-12jan": {
    film: "court-open",
    name: "Tricky courts",
    line: ["Watch the floor.", "It fights back."],
    focus: 930,
    colour: token("--pz-act"),
  },
  // The window shows the room alone; it opens to the room on its poster.
  "den-16jan": {
    film: "den-hunt",
    name: "Your den",
    line: ["Pick a home.", "Bring your friends."],
    focus: 920,
    colour: token("--el-fire"),
  },
  // FILL_MATCH.roulette: a random fighter for everybody, each round.
  "roulette-19jan": {
    film: "roulette-2",
    name: "Roulette",
    line: ["A random fighter.", "Every round."],
    focus: 900,
    colour: token("--el-shadow"),
  },
  // The race itself, from its first frame.
  "boba-race": {
    film: "boba-race",
    name: "Volt Boba",
    line: ["Grab one free.", "Run 30% faster."],
    focus: 850,
    colour: token("--pz-act"),
  },
  // Free at the truck, and 1.3 times the Plaza's speed (PLAZA.boba).
  "boba-5jan": {
    film: "boba-open",
    name: "Volt Boba",
    line: ["Grab one free.", "Run 30% faster."],
    focus: 1035,
    colour: token("--pz-act"),
  },
  // The run up to its first gag, from scripts/instagram/pets-reel
  // (OPENING=1 render.mjs, on claude/instagram-pets-reel).
  pets: {
    film: "pets-runup",
    name: "Pets",
    line: ["They copy you. Mostly."],
    mark: { top: 291, height: 120 },
    focus: 1035,
    colour: token("--el-nature"),
  },
  // The moments before its first, from scripts/instagram/new-year-reel
  // (OPENING=1 render.mjs, on claude/instagram-new-year), on its own night.
  "new-year": {
    film: "new-year-runup",
    name: "Happy New Year",
    line: ["From everyone at the Plaza."],
    mark: { top: 418, height: 124 },
    focus: 1090,
    colour: "#4b62c4",
  },
};
// TikTok's cuts of the two: our logo twice as big (owner, 30 Dec: "sao logo
// game nhỏ xíu thế"), everything else in its place.
OPENINGS["pets-tiktok"] = {
  ...OPENINGS.pets,
  mark: { top: 282, height: 197, logo: true },
  window: { y: 735, height: 646 },
};
OPENINGS["new-year-tiktok"] = {
  ...OPENINGS["new-year"],
  mark: { top: 334, height: 197, logo: true },
};
