/** When each part of the sideways Reel shows (README.md here), in frames. */
import { WARM_UP } from "../reels-2-0/scene";
import type { MatchLog } from "./match-log";
import { END_SECONDS, FPS, WINNER_SECONDS } from "./plan";
import { OPENING_FRAMES } from "./turn";

/** The match dissolves into the winner's moment, and that into the end card,
 * for this long. */
export const DISSOLVE = 8;
export const END_FRAMES = Math.round(END_SECONDS * FPS);
export const WINNER_FRAMES = Math.round(WINNER_SECONDS * FPS);
/** The frames the winner's moment and the end card start to come in on. */
export const startsOf = (log: MatchLog) => {
  const winner = log.frames.length - DISSOLVE;
  return { winner, end: winner + WINNER_FRAMES - DISSOLVE };
};
/** The film's length. */
export const framesOf = (log: MatchLog) => startsOf(log).end + END_FRAMES;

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
