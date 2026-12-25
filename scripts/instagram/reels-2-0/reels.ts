/**
 * The six Reels of update 2.0, as data (README.md here): each one's shots in
 * order, the lines over them, the song and the end card. Read by draw.ts,
 * edit.ts and sound.spec.ts.
 */
import { token } from "../../tiktok/tokens";
import { EVERY_ELEMENT, type Line } from "./words";

export type Song = "pvp-alt" | "pvp" | "lobby" | "raid";
export type Reel = {
  song: Song;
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
    song: "pvp-alt",
    shots: [
      // From 1.6 s: the moon lands at once, and the combo's name, which the
      // frame's side cuts, is gone.
      { film: "roster-duel", from: 1.6, seconds: 2.4 },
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
