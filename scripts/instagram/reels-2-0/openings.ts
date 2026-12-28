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
  /** The mode, the place or the thing the Reel is about; the game itself, as
   * its wordmark, if left out. */
  name?: string;
  /** What you do there, in plain words: one or two short rows. */
  line: string[];
  /** The Reel's colour, as its end card's. */
  colour: string;
  /** Which height of the film its window looks at (px; else FOCUS). */
  focus?: number;
  /** Its film is heard in it too, its loudest moment at this level (as a
   * shot's); only the song is, if left out. */
  sound?: number;
};
export const KINDS = ["window", "banner"] as const;
export type Kind = (typeof KINDS)[number];

/** Read by now (s), and gone by then. */
export const HOLDS = 2;
export const GONE = 2.4;
/** How long an opening is, in frames, and the film it is drawn to. */
export const OPENING_FRAMES = Math.round(GONE * FPS) + 1;
/** The same in seconds. */
export const OPENS = OPENING_FRAMES / FPS;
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
};
