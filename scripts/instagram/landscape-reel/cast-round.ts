/** A deciding round and the match it ends (cast.ts writes it). */
import type { Match } from "./bots";
import type { LoggedRound } from "./round-log";

export type CastRound = LoggedRound & { of: Match };
