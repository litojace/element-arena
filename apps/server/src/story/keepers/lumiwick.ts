/**
 * Chapter 6's Keeper stage, "Come Down" (docs/story/chapter-6.md on
 * claude/story-design, section 8): Lumiwick's raid with Pyranda and
 * Cindrake beside you, their teamwork before the phase, and the phase
 * itself, "A Place to Land" (a-place-to-land.ts).
 */
import {
  CHARACTERS,
  skillReady,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  EMBERWING,
  type RaidBrazier,
} from "../../../../../packages/shared/src/raid.js";
import {
  STORY_LINES,
  type StoryLine,
} from "../../../../../packages/shared/src/story/lines.js";
import type { RaidStoryContext, RaidStoryHint } from "../../raid-story.js";
import { EmberwingArena } from "../../raid-emberwing.js";
import { aPlaceToLand } from "./a-place-to-land.js";
import { near, say } from "./ally-moves.js";
import type { KeeperSeats, StoryKeeper } from "./keeper.js";

/** You are on your way to a brazier when you walk within this of it (radians). */
const HEADING = 0.5;

interface Brazier extends RaidBrazier {
  index: number;
}

/**
 * The allies' teamwork before the phase, while Lumiwick flies; anything
 * else moves as a stand-in does (raid-emberwing.ts, botHint: it leaves a
 * dive's lane and a heat mark, jumps a flame ring, and lights a brazier
 * from its clear side):
 *
 * 1. they light the braziers you are neither on nor walking to, one each;
 * 2. their raid tricks (RAID_BOSS_PERKS.emberwing) on the last brazier,
 *    with a line: Pyranda's Chestnut Mortar when nobody is at it,
 *    Cindrake's Heat Cracks when it stands on it.
 */
export function lumiwickAllies(seats: KeeperSeats): RaidStoryHint {
  return (ctx, bot, input) => {
    const { arena } = ctx;
    const { raid } = arena;
    if (!seats.allies.includes(bot.id) || !(arena instanceof EmberwingArena))
      return undefined;
    if (!raid.airborne || !raid.braziers) return undefined;
    const unlit = raid.braziers
      .map((b, index) => ({ ...b, index }))
      .filter((b) => b.litUntil <= arena.time);
    const you = arena.heroes().find((p) => p.id === seats.playerId);
    const yours = you && you.hp > 0 ? yourBrazier(you, unlit) : undefined;
    const theirs = shareOut(ctx, seats, unlit, yours);
    arena.claimBrazier(bot.id, theirs.get(bot.id)?.index ?? null);
    const [last] = unlit;
    if (!last || unlit.length > 1) return undefined;
    return TRICKS[bot.character]?.(ctx, bot, input, last, yours);
  };
}

const gap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const isOn = (p: Fighter, b: RaidBrazier) =>
  gap(p, b) <= EMBERWING.brazierRadius;

/** The unlit brazier you stand on, or walk toward. */
function yourBrazier(you: Fighter, unlit: readonly Brazier[]) {
  const on = unlit.find((b) => isOn(you, b));
  const { dx, dy } = you.lastInput;
  if (on || !(dx || dy)) return on;
  const off = (b: Brazier) => {
    const turn = Math.atan2(b.y - you.y, b.x - you.x) - Math.atan2(dy, dx);
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
  };
  return unlit
    .filter((b) => off(b) <= HEADING)
    .sort((a, b) => gap(a, you) - gap(b, you))[0];
}

/** One unlit brazier each, yours left to you; each ally the nearest left to it. */
function shareOut(
  { arena }: RaidStoryContext,
  { allies, playerId }: KeeperSeats,
  unlit: readonly Brazier[],
  yours: Brazier | undefined,
) {
  const you = arena.heroes().find((p) => p.id === playerId);
  const standing = arena
    .heroes()
    .filter((p) => allies.includes(p.id) && p.hp > 0);
  // Nowhere to be yet: the one nearest to you is left last.
  const left = unlit
    .filter((b) => b !== yours)
    .sort((a, b) => (you ? gap(b, you) - gap(a, you) : 0))
    .slice(0, standing.length);
  const shares = new Map<string, Brazier>();
  for (const p of standing) {
    const [nearest] = left.sort((a, b) => gap(a, p) - gap(b, p));
    if (!nearest) break;
    shares.set(p.id, nearest);
    left.splice(left.indexOf(nearest), 1);
  }
  return shares;
}

type Trick = (
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  last: Brazier,
  yours: Brazier | undefined,
) => Input | undefined;

/** Each ally's trick on the last unlit brazier, by champion. */
const TRICKS: Partial<Record<Fighter["character"], Trick>> = {
  // Over any wall, and it lights where it lands: for one nobody is at.
  pyranda(ctx, bot, input, last, yours) {
    if (yours || isOn(bot, last)) return undefined;
    return cast(
      ctx,
      bot,
      input,
      "chestnut-mortar",
      last,
      STORY_LINES.c6Delivery,
    );
  },
  cindrake(ctx, bot, input, last) {
    if (!isOn(bot, last)) return undefined;
    return cast(ctx, bot, input, "heat-cracks", last, STORY_LINES.c6Lit);
  },
};

/** An ally's skill at the last brazier, once it is ready, in reach and nothing is about to land on it. */
function cast(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  skillId: string,
  at: RaidBrazier,
  line: StoryLine,
): Input | undefined {
  const { arena } = ctx;
  const slot = CHARACTERS[bot.character].skills.findIndex(
    (s) => s.id === skillId,
  );
  const skill = CHARACTERS[bot.character].skills[slot];
  if (
    !skill ||
    !skillReady(bot, slot, arena.time) ||
    gap(bot, at) > Math.max(skill.range, EMBERWING.brazierRadius) ||
    arena.raid.warnings.some((w) => near(bot, w))
  )
    return undefined;
  // Once a flight: the brazier's own light answers the rest.
  say(ctx, `${skillId}-${arena.raid.takeoffAt}`, line);
  return {
    ...input,
    dx: 0,
    dy: 0,
    basic: false,
    dash: false,
    skill: slot,
    aimX: at.x,
    aimY: at.y,
  };
}

/**
 * Chapter 6's Keeper stage (keepers.ts).
 *
 * Its health is its own: braziers bring Lumiwick down again and again, so
 * at the shared ×1.7 the fight was short (148 s for a Normal bot, 20 of 20
 * won). Measured with scripts/balance/story-stages.ts, 54 games a level (22
 * Dec), against the rule in packages/shared/src/story/allies.ts:
 *
 * | Trail ×2.4  | Easy 72% | Normal 83%, in 191 s | Human 83% | Hard 93%, in 169 s |
 * | Encore ×1.4 |          |                      | Human 81% |
 * | Encore ×1.7 |          |                      | Human 61% |
 */
export const LUMIWICK: StoryKeeper = {
  phase: aPlaceToLand,
  hint: lumiwickAllies,
  health: { trail: 2.4, encore: 1.7 },
};
