/**
 * The six Reels of update 2.0, as data (README.md here): each one's shots in
 * order, the lines over them, the song and the end card. Read by draw.ts,
 * edit.ts and sound.spec.ts.
 */
import { token } from "../../tiktok/tokens";
import type { ClipName } from "../launch-reel/hits";
import { EVERY_ELEMENT, type Line } from "./words";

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
    /** Seconds before its last shot ends that it is gone (default 0). */
    leave?: number;
  })[];
  /** `cut`: it starts where the last shot's picture already is, no crossfade. */
  end: { colour: string; seconds: number; cut?: boolean };
};

export const REELS: Record<string, Reel> = {
  "1-roster": {
    // 146 beats a minute from its first second (docs/music.md): its second
    // bar opens as the moon lands, 9 frames in.
    song: { track: "pvp-alt", from: (4 * 60) / 146 - 9 / 30 },
    hits: [
      {
        what: "Full Moon lands",
        shot: 0,
        at: 9,
        sounds: { "full-moon": 0, slam: -3 },
      },
      {
        what: "the line-up comes in",
        shot: 1,
        at: 3,
        sounds: { whoosh: -5 },
        soft: true,
      },
      {
        what: "Play free",
        shot: -1,
        at: 0,
        sounds: { bell: 0, knockout: -2 },
      },
    ],
    shots: [
      // From frame 8: until then the combo's name runs off the side.
      { film: "roster-duel", from: 8 / 30, seconds: 82 / 30 },
      { film: "lineup", from: 0, seconds: 12 },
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
        leave: 1.6,
      },
    ],
    end: { colour: token("--el-fire"), seconds: 2.4, cut: true },
  },
};
