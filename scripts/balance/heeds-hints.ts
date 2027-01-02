/**
 * A raid room tells its stand-in bots what to do about every warning
 * (RaidArena.botInput): a beginner knows none of it. This has the player's
 * bot follow those hints only a share of the time, decided again every
 * second and a half; else it plays on as its own brain says. A Keeper's
 * story phase keeps its hints: nobody goes down in it, and a bot without
 * them never ends it.
 */
import { RaidArena } from "../../apps/server/src/raid.ts";
import type { Arena } from "../../apps/server/src/simulation.ts";

const DECIDES_EVERY = 1.5;

export function heedsHints(
  room: Arena,
  playerId: string,
  share: number,
  random: () => number,
) {
  if (!(room instanceof RaidArena)) return;
  const hinted = room.botInput.bind(room);
  let until = 0,
    heeds = false;
  room.botInput = (bot, input) => {
    if (bot.id !== playerId || room.raid.story?.holding)
      return hinted(bot, input);
    if (room.time >= until) {
      until = room.time + DECIDES_EVERY;
      heeds = random() < share;
    }
    return heeds ? hinted(bot, input) : input;
  };
}
