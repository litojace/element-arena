/**
 * The 12 Jan Reel: "watch the floor" (court-scenes.ts), cut (README.md
 * here). Each court under its own name, one trick at a time.
 */
import { ARENAS } from "../../../packages/shared/src/index";
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { OPENING_FRAMES } from "./openings";
import type { Reel } from "./reel";

/** Each take: from and for how long (s), and its court. */
const TAKES = [
  ["court-lily", 0, 3.3, "tide-pools"],
  ["court-kitchen", 0, 3.2, "ember-forge"],
  ["court-neon", 0, 3.2, "neon-rooftop"],
  ["court-sand", 0, 3.8, "sandstorm-canyon"],
  ["court-toys", 0, 3.9, "shifting-ruins"],
] as const;

/** Frames of the title's opening (opening.ts), and of its film after it. */
const TITLE = OPENING_FRAMES;
const AFTER = 10;

/** The words' top, all at one height: clear of the toy box's health orb. */
const WORDS_TOP = 322;

export const COURT_EDITS: Record<string, Reel> = {
  "courts-12jan": {
    // The first splash on a downbeat.
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, TITLE + AFTER + 64) },
    hits: [],
    shots: [
      { film: "courts-12jan-opening-window", from: 0, seconds: TITLE / 30 },
      { film: "court-open", from: TITLE / 30, seconds: AFTER / 30, cut: true },
      ...TAKES.map(([film, from, seconds]) => ({
        film,
        from,
        seconds,
        sound: 0,
        cut: true,
      })),
    ],
    lines: TAKES.map(([, , , court], i) => ({
      text: ARENAS[court].name.toUpperCase(),
      on: [i + 2, i + 2] as [number, number],
      after: 0.1,
      stays: 1.5,
      top: WORDS_TOP,
    })),
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};

/** The cover's own line, over the last court (README.md here). */
COURT_EDITS["courts-cover"] = {
  ...COURT_EDITS["courts-12jan"],
  shots: [{ film: "court-toys", from: 0, seconds: 3.9 }],
  lines: [{ text: "WATCH THE FLOOR.", on: [0, 0], top: WORDS_TOP }],
};
