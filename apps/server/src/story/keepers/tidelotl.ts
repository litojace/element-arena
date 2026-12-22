/**
 * Chapter 2's Keeper stage, "Tide's Out" (docs/story/chapter-2.md on
 * claude/story-design, section 8): Tidelotl's raid with Tidefin and Glacelle
 * beside you, who its bubbles seal first, the allies' teamwork before the
 * phase, and the phase itself, "Nobody Leaves" (nobody-leaves.ts).
 */
import {
  CHARACTERS,
  normalize,
  skillReady,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid.js";
import {
  STORY_LINES,
  type StoryLine,
} from "../../../../../packages/shared/src/story/lines.js";
import type {
  RaidStoryContext,
  RaidStoryCues,
  RaidStoryHint,
} from "../../raid-story.js";
import { say, walkTo } from "./ally-moves.js";
import type { KeeperSeats, StoryKeeper } from "./keeper.js";
import { lagoonOf } from "./lagoon.js";
import { nobodyLeaves } from "./nobody-leaves.js";

/** What an ally says as it comes to pop you out. */
const KEEP_MASHING: Partial<Record<Fighter["character"], StoryLine>> = {
  tidefin: STORY_LINES.c2TidefinKeepMashing,
  glacelle: STORY_LINES.c2GlacelleKeepMashing,
};
/** A skill's place in its champion's kit. */
const slotOf = (champion: "tidefin" | "glacelle", id: string) =>
  CHARACTERS[champion].skills.findIndex((s) => s.id === id);
const TIDE_DOUBLE = slotOf("tidefin", "tide-double");
const FROST_BLOOM = slotOf("glacelle", "frost-bloom");
/** How far Glacelle blooms (a little inside the skill's own range). */
const BLOOM_REACH = 480;
/** How far from its double Tidefin gets while the ripple stays on it. */
const CLEAR_OF_DOUBLE = TIDEWYRM.dive.radius + 60;

/**
 * Whom the Bubble Prisons seal, before the phase: you first, so an ally
 * pops you out, then an ally, so you pop one out, and so on in turn. It is
 * what the phase asks of you.
 */
export function tidelotlCues({ playerId, allies }: KeeperSeats): RaidStoryCues {
  return {
    target(ctx, kind, alive) {
      if (kind !== "prison") return undefined;
      const before = lagoonOf(ctx).sealed;
      const yours = before.filter((id) => id === playerId).length;
      const theirs = before.length - yours;
      if (yours <= theirs) return alive.find((p) => p.id === playerId);
      const turn = allies[theirs % allies.length];
      return (
        alive.find((p) => p.id === turn) ??
        alive.find((p) => allies.includes(p.id))
      );
    },
  };
}

/**
 * The allies' teamwork before the phase, in the order it is tried; anything
 * else moves as a stand-in does (which leads a dive onto an island and
 * steps off, and pops whoever is sealed: raid-tidewyrm.ts, botHint):
 *
 * 1. the nearer of them calls out as it comes to pop you out;
 * 2. High Tide: the nearer of them shares your island;
 * 3. their raid tricks on cue (RAID_PERKS), each with its line.
 */
export function tidelotlAllies(seats: KeeperSeats): RaidStoryHint {
  return (ctx, bot, input) => {
    if (!seats.allies.includes(bot.id) || !ctx.boss) return undefined;
    const sealed = ctx.arena.raid.prisons ?? [];
    if (sealed.some((q) => q.playerId === bot.id)) return undefined;
    callOut(ctx, bot, seats);
    return (
      shareIsland(ctx, bot, input, seats) ??
      ALLY_TRICKS[bot.character]?.(ctx, bot, input)
    );
  };
}

/** Free allies, the nearest to `at` first. */
const freeAllies = (
  { arena }: RaidStoryContext,
  { allies }: KeeperSeats,
  at: { x: number; y: number },
) =>
  arena
    .heroes()
    .filter(
      (p) =>
        p.hp > 0 &&
        allies.includes(p.id) &&
        !arena.raid.prisons?.some((q) => q.playerId === p.id),
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y),
    );

function callOut(ctx: RaidStoryContext, bot: Fighter, seats: KeeperSeats) {
  const yours = ctx.arena.raid.prisons?.find(
    (q) => q.playerId === seats.playerId,
  );
  const line = KEEP_MASHING[bot.character];
  if (!yours || !line || freeAllies(ctx, seats, yours)[0] !== bot) return;
  say(ctx, `out-${yours.startedAt}`, line);
}

/** The water is about to be over everything but the islands. */
const highWater = ({ arena }: RaidStoryContext) =>
  (arena.raid.floodUntil ?? 0) > arena.time ||
  arena.raid.warnings.some(
    (w) => w.kind === "hightide" || (w.kind === "wave" && w.high),
  ) ||
  !!arena.raid.waves?.some((w) => w.high);

function shareIsland(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  seats: KeeperSeats,
): Input | undefined {
  if (!highWater(ctx)) return undefined;
  const { arena } = ctx;
  const you = arena.heroes().find((p) => p.id === seats.playerId && p.hp > 0);
  const lagoon = lagoonOf(ctx);
  const yours = you && lagoon.islandAt(you.x, you.y);
  // The nearer ally comes to you; the other one's nearest free island is the
  // stand-in's own move (yours is full by then, or it is the way it goes).
  if (!yours || freeAllies(ctx, seats, yours)[0] !== bot) return undefined;
  const side = normalize(bot.x - you.x || 1, bot.y - you.y);
  const spot = {
    x: yours.x + side.x * yours.radius * 0.5,
    y: yours.y + side.y * yours.radius * 0.5,
  };
  // It walks, and nothing else: no skill or dash carries it off again.
  return walkTo(bot, { ...input, skill: -1, dash: false }, spot);
}

type AllyTrick = (
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
) => Input | undefined;

/** The allies' raid tricks against Tidelotl, by champion (RAID_PERKS). */
const ALLY_TRICKS: Partial<Record<Fighter["character"], AllyTrick>> = {
  // "While your double is out, the dive ripple follows it instead of you":
  // it leads the ripple onto an island (a stand-in's own move), leaves its
  // double there to take the dive, and gets clear.
  tidefin(ctx, bot, input) {
    const { arena } = ctx;
    const dive = arena.raid.warnings.find(
      (w) =>
        w.kind === "dive" &&
        w.targetId === bot.id &&
        (w.lockAt === undefined || arena.time < w.lockAt),
    );
    if (!dive) return undefined;
    const lagoon = lagoonOf(ctx);
    const double = bot.clone;
    if (double && double.until > arena.time) {
      if (!lagoon.islandAt(double.x, double.y)) return undefined;
      const away = normalize(bot.x - double.x || 1, bot.y - double.y);
      return walkTo(
        bot,
        { ...input, skill: -1, dash: false },
        {
          x: double.x + away.x * CLEAR_OF_DOUBLE,
          y: double.y + away.y * CLEAR_OF_DOUBLE,
        },
      );
    }
    if (
      !lagoon.islandAt(bot.x, bot.y) ||
      !skillReady(bot, TIDE_DOUBLE, arena.time)
    )
      return undefined;
    say(ctx, `double-${dive.id}`, STORY_LINES.c2WhichOne);
    return { ...input, skill: TIDE_DOUBLE };
  },
  // "Blooming on a stranded Tidelotl freezes it there 2 seconds longer."
  glacelle(ctx, bot, input) {
    const { arena, boss } = ctx;
    const { raid } = arena;
    if (
      !boss ||
      raid.submerged ||
      raid.exposedUntil <= arena.time ||
      !lagoonOf(ctx).islandAt(boss.x, boss.y) ||
      Math.hypot(boss.x - bot.x, boss.y - bot.y) > BLOOM_REACH ||
      !skillReady(bot, FROST_BLOOM, arena.time)
    )
      return undefined;
    say(ctx, `bloom-${raid.strands ?? 0}`, STORY_LINES.c2Pretty);
    return { ...input, skill: FROST_BLOOM, aimX: boss.x, aimY: boss.y };
  },
};

/**
 * Tidelotl's health against its solo raid's (scripts/balance/
 * story-stages.ts, 22 Dec). On the trail as chapter 1's Keeper: ×1.7 was
 * won by all 144 bots of four levels, in 138 s (human-like) to 180 s (Easy).
 * Its Encore at chapter 1's ×1 was no fight at all, and health mostly makes
 * it longer:
 *
 * | Encore | Human-like bot | Win time |
 * | ×1     | 24 of 24       | 158 s    |
 * | ×1.6   | 22 of 24       | 229 s    |
 * | ×2     | 41 of 48       | 290 s    |
 * | ×2.2   | 20 of 24       | 326 s    |
 * | ×3     | 12 of 24       | 419 s    |
 *
 * So ×2: the hardest that still ends within five minutes.
 */
const HEALTH = { trail: 1.7, encore: 2 };
/** How much harder it hits in the Encore (docs/story-chapter-2.md, "Balance"). */
const ENCORE_DAMAGE = 1.5;

/** Chapter 2's Keeper stage (keepers.ts). */
export const TIDELOTL: StoryKeeper = {
  phase: nobodyLeaves,
  cues: tidelotlCues,
  hint: tidelotlAllies,
  health: HEALTH,
  encoreDamage: ENCORE_DAMAGE,
};
