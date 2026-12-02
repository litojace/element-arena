import { z } from "zod";

/**
 * Play of the day on the Plaza's LED wall (migration 20261202160000): the
 * best showing in a match against people over the last 24 hours, the most
 * KOs. The game server asks the database every few minutes while people are
 * on the Plaza (PLAY_OF_DAY.refreshMs) and sends it as "plaza-potd"; the
 * wall takes turns between it and its own screen while no one is on the
 * runway (PLAY_OF_DAY.showMs each).
 */
export const PLAY_OF_DAY = {
  refreshMs: 5 * 60_000,
  showMs: 8_000,
} as const;

export const playOfDaySchema = z.object({
  name: z.string().min(1).max(40),
  character: z.string().max(24),
  kos: z.number().int().positive(),
  dealt: z.number().int().nonnegative(),
  mode: z.string().max(16),
  at: z.string(),
});
export type PlayOfDay = z.infer<typeof playOfDaySchema>;

/** How the wall words a match's mode. */
export function playOfDayMode(mode: string) {
  return mode === "teams" ? "2v2" : mode === "ffa" ? "Free-for-all" : "Duel";
}
