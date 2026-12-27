/**
 * One promo match (scripts/pvp-video/README.md): Expert bots in a duel, a
 * 2v2 or a free-for-all of four, built the same way for casting (cast.ts,
 * cast-match.ts) and for recording (dump.ts). The arena's randomness comes
 * from its room code and each bot's from its seed, so the same seed, match
 * and line-up play the same match.
 */
import type {
  ArenaId,
  CharacterId,
  MatchMode,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain } from "../../apps/server/src/bot.ts";

/**
 * The seats: "me" is the player the harness's client plays as. In a 2v2 the
 * arena seats them Blue, Red, Blue, Red ("me" and "p3" against "p2" and
 * "p4"); in a free-for-all each is its own side.
 */
export const SEATS = ["me", "p2", "p3", "p4"];
/** Fighters in a promo match of each mode. */
export const MODE_SEATS = { duel: 2, teams: 4, ffa: 4 } as const;
export type PromoMode = keyof typeof MODE_SEATS;

/**
 * Seconds into the break between rounds when "me" takes its rite. A bot
 * takes one the moment it is offered, too fast to film; "me" waits, so the
 * cards can be seen, then takes the one its bot would have. Casting and
 * the dump both play this way, so the match is the same in both.
 */
export const RITE_DELAY = 3.5;

/** Who plays a seat: the game's Expert bot, unless a film asks for another. */
export type Brain = (id: string, seed: number) => BotBrain;
const expert: Brain = (id, seed) => new BotBrain(id, "expert", seed);

export function promoArena(
  seed: number,
  match: number,
  picks: CharacterId[],
  arenaId: ArenaId,
  mode: MatchMode = "ffa",
  /**
   * "me" takes its rites RITE_DELAY s into each break (promoTick), as a
   * player does. A duel always does; the whole-match casting (cast-match.ts)
   * asks for it in every mode. A free-for-all round from cast.ts keeps its
   * bot picking at once, so the rounds cast before still play the same.
   */
  playerRites = mode === "duel",
  brain: Brain = expert,
) {
  const arena = new Arena(`PROMO${seed}-${match}`, mode);
  arena.arenaId = arenaId;
  // Event ids well above anything the harness's client has seen.
  arena.serial = 100_000;
  picks.forEach((c, i) => {
    const id = SEATS[i];
    arena.add(id, id, c);
    arena.bots.set(id, brain(id, seed * 100_003 + match * 13 + i));
  });
  if (playerRites) {
    // "me" is offered its rites as a player is (its bot steps aside).
    const offer = arena.offerRites.bind(arena);
    arena.offerRites = (team) => {
      const bot = arena.bots.get("me")!;
      arena.bots.delete("me");
      offer(team);
      // Back first, as it was (bots think in this order).
      const rest = [...arena.bots];
      arena.bots.clear();
      arena.bots.set("me", bot);
      for (const [id, brain] of rest) arena.bots.set(id, brain);
    };
  }
  arena.start();
  arena.acknowledgeInstructions("me");
  return arena;
}

/** One tick of a promo match: the arena's, and "me" taking its rite. */
export function promoTick(arena: Arena) {
  arena.tick();
  const me = arena.players.find((p) => p.id === "me");
  if (
    arena.phase === "intermission" &&
    me?.riteOffer &&
    arena.time - arena.roundEndedAt >= RITE_DELAY
  )
    arena.pickRite("me", arena.botRite(me, me.riteOffer));
}

/**
 * The side that took the round just ended (team in a duel or 2v2, seat in a
 * free-for-all), or null on a double knockout.
 */
export function roundSide(arena: Arena): number | null {
  return arena.roundWinnerTeam ?? null;
}
