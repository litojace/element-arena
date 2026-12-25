/**
 * The six Reels of update 2.0, as data (README.md here): each one's shots in
 * order, the lines over them, the song and the end card. Read by draw.ts,
 * edit.ts and sound.spec.ts.
 */
import { token } from "../../tiktok/tokens";
import type { ClipName } from "../launch-reel/hits";
import { beatFrames, songFrom } from "./beats";
import { STOP_BEATS } from "./lineup-layout";
import { FPS } from "./plan";
import { ELEMENTS, EVERY_ELEMENT, type Line } from "./words";

export type Reel = {
  /** The song, and how many seconds into it the Reel starts. */
  song: { track: "pvp-alt" | "pvp" | "lobby"; from: number };
  /**
   * The few game sounds over the song, each on frame `at` of its shot (-1:
   * the end card), its loudest moment against the song's level (dB).
   */
  hits: {
    what: string;
    shot: number;
    at: number;
    sounds: Partial<Record<ClipName, number>>;
    /** Small enough that the song stays as it is under it. */
    soft?: true;
  }[];
  /** Each shot's film (OUT/raw/<film>.mp4), and the part of it that shows. */
  shots: { film: string; from: number; seconds: number; cut?: boolean }[];
  /** The lines, each over the shots `on` (first and last, from 0). */
  lines: (Line & {
    on: [first: number, last: number];
  })[];
  /** `cut`: it starts where the last shot's picture already is, no crossfade. */
  end: { colour: string; seconds: number; cut?: boolean };
};

/** Reel 1's cuts fall on its song's beats, counted from the moon's landing. */
const MOON = 9;
const onBeat = (n: number) => Math.round(MOON + n * beatFrames("pvp-alt"));
const beats = (from: number, to: number) => (onBeat(to) - onBeat(from)) / FPS;
const PARADE = ELEMENTS.length * STOP_BEATS;

export const REELS: Record<string, Reel> = {
  "1-roster": {
    // The song's second bar opens as the moon lands.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 4, MOON) },
    hits: [
      {
        what: "Full Moon lands",
        shot: 0,
        at: MOON,
        sounds: { "full-moon": 0, slam: -3 },
      },
      {
        what: "the line-up comes in",
        shot: 1,
        at: 0,
        sounds: { whoosh: -5 },
        soft: true,
      },
      {
        what: "Kraken Grasp closes",
        shot: 2,
        at: 13,
        sounds: { "kraken-grasp": -1, slam: -4 },
      },
      {
        what: "Play free",
        shot: -1,
        at: 0,
        sounds: { bell: 0, knockout: -2 },
      },
    ],
    shots: [
      // From frame 8 of its film: the moon is already on its way down.
      { film: "roster-duel", from: 8 / FPS, seconds: onBeat(6) / FPS },
      { film: "lineup", from: 0, seconds: beats(6, 6 + PARADE), cut: true },
      {
        film: "roster-brawl",
        from: 0,
        seconds: beats(6 + PARADE, 12 + PARADE),
        cut: true,
      },
    ],
    lines: [
      {
        text: "Cute? Yes. Chill? Nope.",
        edge: [token("--mode-duel")],
        on: [0, 0],
      },
      {
        text: "18 of them. Pick yours.",
        edge: EVERY_ELEMENT,
        on: [1, 1],
      },
      {
        text: "Bring friends. Fight them.",
        edge: [token("--mode-ffa")],
        on: [2, 2],
      },
    ],
    end: { colour: token("--el-fire"), seconds: 2.2, cut: true },
  },
};
