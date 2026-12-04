/**
 * One promo match (scripts/pvp-video/README.md): a free-for-all of four
 * Expert bots, built the same way for casting (cast.ts) and for recording
 * (dump.ts). The arena's randomness comes from its room code and each bot's
 * from its seed, so the same seed, match and line-up play the same match.
 */
import type { ArenaId, CharacterId } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain } from "../../apps/server/src/bot.ts";

/** The seats: "me" is the player the harness's client plays as. */
export const SEATS = ["me", "p2", "p3", "p4"];

export function promoArena(
  seed: number,
  match: number,
  picks: CharacterId[],
  arenaId: ArenaId,
) {
  const arena = new Arena(`PROMO${seed}-${match}`, "ffa");
  arena.arenaId = arenaId;
  // Event ids well above anything the harness's client has seen.
  arena.serial = 100_000;
  picks.forEach((c, i) => {
    const id = SEATS[i];
    arena.add(id, id, c);
    arena.bots.set(
      id,
      new BotBrain(id, "expert", seed * 100_003 + match * 13 + i),
    );
  });
  arena.start();
  arena.acknowledgeInstructions("me");
  return arena;
}
