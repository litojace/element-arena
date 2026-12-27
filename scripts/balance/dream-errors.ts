/**
 * A dreamer who makes mistakes, for the balance runs of Snoozaku's stage
 * (c4-t8). A bot in the player's seat reads every dream at once and never
 * steps wrong, which no person does, so its third star ("every dream right
 * the first time") says nothing. This one takes a while to read a new dream
 * and, at each rune, may walk onto a wrong pad.
 *
 * Only the balance runs use it: it wraps one room's own bot moves, in the
 * raid's dreams and in the story phase's, and no game code knows of it.
 */
import type { Fighter } from "../../packages/shared/src/index.ts";
import { DREAM_RUNES, type DreamRune } from "../../packages/shared/src/raid.ts";
import { SomnaraArena } from "../../apps/server/src/raid-somnara.ts";
import { walkTo } from "../../apps/server/src/story/keepers/ally-moves.ts";
import {
  padOf,
  padUnder,
} from "../../apps/server/src/story/keepers/snoozaku-moves.ts";

export interface DreamErrors {
  /** Chance of a wrong pad, at each rune. */
  errs: number;
  /** Seconds to read a new dream before the first step. */
  reads: number;
}

/** What its bots know of a dream, which the class keeps to itself. */
interface DreamBots {
  botRune(bot: Fighter): DreamRune | undefined;
}

/** Makes `playerId`'s bot in this room read as `how` says; `dice` gives 0 to 1. */
export function erringDreamer(
  room: object,
  playerId: string,
  how: DreamErrors,
  dice: () => number,
) {
  if (!(room instanceof SomnaraArena))
    throw new Error("Dream errors need Snoozaku's room (stage c4-t8)");
  const wrongAt = new Map<string, DreamRune | undefined>();
  /** The wrong rune it takes at this step of this dream, decided once. */
  const wrongRune = (bot: Fighter, right: DreamRune) => {
    const dream = room.raid.dream!;
    const step = `${dream.id}:${dream.step}`;
    if (!wrongAt.has(step)) {
      const others = DREAM_RUNES.filter(
        (r) => r !== right && r !== padUnder(bot),
      );
      wrongAt.set(
        step,
        dice() < how.errs
          ? others[Math.floor(dice() * others.length)]
          : undefined,
      );
    }
    return wrongAt.get(step);
  };
  const reading = () =>
    room.time < (room.raid.dream?.startedAt ?? -Infinity) + how.reads;

  const bots = room as unknown as DreamBots;
  const knows = bots.botRune.bind(room);
  bots.botRune = (bot) => {
    const right = knows(bot);
    if (bot.id !== playerId || !right) return right;
    return reading() ? undefined : (wrongRune(bot, right) ?? right);
  };

  const phase = room.storyPhase;
  if (!phase?.botInput) throw new Error("c4-t8 has no story phase to wrap");
  const moves = phase.botInput.bind(phase);
  room.storyPhase = {
    ...phase,
    botInput(ctx, bot, input) {
      const dream = room.raid.dream;
      const view = room.storyDream;
      if (bot.id !== playerId || !dream || !view) return moves(ctx, bot, input);
      const still = { ...input, dx: 0, dy: 0, basic: false, skill: -1 };
      if (reading()) return { ...still, dash: false };
      const runes = view.backwards ? [...view.runes].reverse() : view.runes;
      const right = runes[dream.step];
      const stood = dream.stood?.includes(playerId);
      const wrong = right && !stood ? wrongRune(bot, right) : undefined;
      return wrong
        ? walkTo(bot, { ...still, dash: false }, padOf(wrong))
        : moves(ctx, bot, input);
    },
  };
}
