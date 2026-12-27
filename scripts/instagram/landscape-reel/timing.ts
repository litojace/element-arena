/** When each part of the sideways Reel shows (README.md here), in frames. */
import { WARM_UP } from "../reels-2-0/scene";
import type { MatchLog } from "./match-log";
import { END_SECONDS, FPS } from "./plan";
import { OPENING_FRAMES } from "./turn";

/** The match dissolves into the end card for this long. */
export const DISSOLVE = 8;
export const END_FRAMES = Math.round(END_SECONDS * FPS);
/** The film's length: the match, and what of the card comes after it. */
export const framesOf = (log: MatchLog) =>
  log.frames.length + END_FRAMES - DISSOLVE;

/** The frames somebody is knocked out on: the song steps back for each. */
export const fallsOf = ({ frames }: MatchLog) =>
  frames.flatMap(({ hp }, f) =>
    f && hp.some((now, seat) => now <= 0 && frames[f - 1].hp[seat] > 0)
      ? [f]
      : [],
  );

/** The song's own first big hit falls as the turn is done. */
export const SONG = { track: "pvp", hit: 20, on: OPENING_FRAMES } as const;
/** Seconds of fight heard before the film's first frame (dump.ts). */
export const LEAD = WARM_UP / FPS;
