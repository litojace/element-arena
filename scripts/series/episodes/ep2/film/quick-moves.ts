/**
 * Where somebody in episode 2 moves so fast, and is meant to, that
 * check-trembles.mts takes it for a line that trembles or jumps: in the shot's
 * seconds. Each was looked at frame by frame; a new one is looked at too before
 * it comes in here.
 */
import type { QuickMove } from "../../ep1/quick-moves";

export const QUICK_MOVES: readonly (QuickMove & { shot: number })[] = [];
