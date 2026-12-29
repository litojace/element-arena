/**
 * Snoozaku's allies before its phase (docs/story/chapter-4.md on
 * claude/story-design, section 8, "The story AI"). The player is always the
 * Dreamer (SomnaraArena: a story's company never is), and the allies are
 * the team who steps where they step, in the order tried:
 *
 * 1. tap the player awake;
 * 2. Mystowl's Mind Maze at a new dream, from Deep Sleep on (Dozing is the
 *    player's to learn alone), and Astrabun's Moon Hop onto a far pad when
 *    the clock is short;
 * 3. knowing the next rune (a Mind Maze, or the player's call), the nearer
 *    ally steps it if it is nearer than the player;
 * 4. follow the player onto the pad they stepped last, and off it.
 *
 * No dream: undefined, and the ally fights as a stand-in does. No step of
 * theirs is a wrong one (SomnaraArena.enterPad).
 */
import {
  skillReady,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import type { DreamRune } from "../../../../../packages/shared/src/raid.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { SomnaraArena } from "../../raid-somnara.js";
import type { RaidStoryContext, RaidStoryHint } from "../../raid-story.js";
import type { Point } from "../../court-route.js";
import { near, say, walkTo } from "./ally-moves.js";
import {
  dreamRoom,
  hopRings,
  nearer,
  padOf,
  padUnder,
  tapAwake,
} from "./snoozaku-moves.js";

/** Astrabun hops when the player's pad is this far and this little time is left. */
const HOP = { far: 260, left: 5 } as const;
/** How far Moon Hop may be from the pad it lands on or beside. */
const HOP_REACH = { from: 160, to: 430 } as const;
/** An ally that has stood on the player's pad steps this far off it. */
const OFF = 95;

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const seconds = (ctx: RaidStoryContext, until: number) =>
  until - ctx.arena.time;

export function snoozakuAllies(
  playerId: string,
  allies: readonly string[],
): RaidStoryHint {
  /** The pad the player stood on last, in which dream. */
  let last: { dream: number; rune: DreamRune } | undefined;
  /** What each ally has followed the player onto. */
  const followed = new Map<string, typeof last>();

  const follow = (ctx: RaidStoryContext, bot: Fighter, input: Input) => {
    if (!last || last.dream !== ctx.arena.raid.dream?.id) return still(input);
    const pad = padOf(last.rune);
    if (apart(bot, pad) < 30) followed.set(bot.id, last);
    const been = followed.get(bot.id) === last;
    const side = allies.indexOf(bot.id) ? 1 : -1;
    return walkTo(
      bot,
      still(input),
      been ? { x: pad.x + OFF * side, y: pad.y } : pad,
    );
  };

  return (ctx, bot, input) => {
    const room = dreamRoom(ctx);
    const { raid } = room;
    const player = room.players.find((p) => p.id === playerId);
    if (!allies.includes(bot.id) || !player) return undefined;
    const tap = tapAwake(ctx, bot, input, player, allies);
    if (tap) return tap;
    const dream = raid.dream;
    // The Quiet Zone first, dream or not: the raid's own stand-ins know it.
    if (!dream || raid.quietZone) return undefined;
    const under = padUnder(player);
    if (under && (last?.dream !== dream.id || last.rune !== under))
      last = { dream: dream.id, rune: under };

    const falling = raid.warnings.find((w) => near(bot, w));
    if (falling) return walkTo(bot, still(input), awayFrom(bot, falling));
    const trick = TRICKS[bot.character]?.(room, ctx, bot, input, player);
    if (trick) return trick;
    const next = nextRune(room, bot);
    if (next) {
      const pad = padOf(next);
      const [first] = room
        .heroes()
        .filter((p) => p.hp > 0)
        .sort(nearer(pad));
      if (first === bot)
        return hopRings(ctx, bot, walkTo(bot, still(input), pad));
    }
    return hopRings(ctx, bot, follow(ctx, bot, input));
  };
}

/** It works the dream: no attack, no dash. */
const still = (input: Input): Input => ({
  ...input,
  dx: 0,
  dy: 0,
  basic: false,
  skill: -1,
  dash: false,
});

const awayFrom = (bot: Fighter, w: Point) => ({
  x: bot.x + (bot.x - w.x || 1),
  y: bot.y + (bot.y - w.y),
});

/**
 * The rune an ally knows for the step the team is on: from its own view of
 * the dream (a Mind Maze's), or one the player called. Never the secret.
 */
function nextRune(room: SomnaraArena, bot: Fighter): DreamRune | undefined {
  const dream = room.raid.dream!;
  const view = room.dreamFor(bot.id);
  if (view?.full)
    return (view.backwards ? [...view.runes].reverse() : view.runes)[
      dream.step
    ];
  return [...(room.raid.runeCalls ?? [])]
    .reverse()
    .find((q) => q.step === dream.step && q.until > room.time)?.rune;
}

type Trick = (
  room: SomnaraArena,
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  player: Fighter,
) => Input | undefined;

const slotOf = (room: SomnaraArena, bot: Fighter, id: string) =>
  room.kit(bot).skills.findIndex((s) => s.id === id);

/** The allies' raid tricks against Snoozaku, by champion (RAID_BOSS_PERKS.somnara). */
const TRICKS: Partial<Record<Fighter["character"], Trick>> = {
  // "Reveals the current dream sequence to the whole team."
  mystowl(room, ctx, bot, input, player) {
    const dream = room.raid.dream!;
    if (room.dreamFor(bot.id)?.full) {
      // Its line once the maze is up (the maze has a message of its own).
      say(ctx, `maze-${dream.id}`, STORY_LINES.c4MindMaze);
      return undefined;
    }
    const slot = slotOf(room, bot, "mind-maze");
    if (room.raid.phase < 2 || !skillReady(bot, slot, room.time))
      return undefined;
    return { ...still(input), skill: slot, aimX: player.x, aimY: player.y };
  },
  // "Landing on (or right beside) a rune pad counts as stepping on it."
  astrabun(room, ctx, bot, input, player) {
    const dream = room.raid.dream!;
    if (seconds(ctx, dream.until) > HOP.left) return undefined;
    const slot = slotOf(room, bot, "moon-hop");
    const pad = headedFor(player);
    if (!pad || apart(player, pad) < HOP.far) return undefined;
    const reach = apart(bot, pad);
    if (
      !skillReady(bot, slot, room.time) ||
      reach < HOP_REACH.from ||
      reach > HOP_REACH.to
    )
      return undefined;
    say(ctx, `hop-${dream.id}`, STORY_LINES.c4MoonHop);
    return { ...still(input), skill: slot, aimX: pad.x, aimY: pad.y };
  },
};

/** The pad a fighter is running to: the nearest one ahead of them. */
function headedFor(p: Fighter) {
  if (Math.hypot(p.vx, p.vy) < 40) return undefined;
  const way = Math.atan2(p.vy, p.vx);
  return [...PADS]
    .sort(nearer(p))
    .find((q) => Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - way) > 0.9);
}
const PADS = (["circle", "star", "moon", "wave"] as const).map(padOf);
