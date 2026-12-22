/**
 * Chapter 5's Keeper stage, "Main Character" (docs/story/chapter-5.md on
 * claude/story-design, section 8): Prismell's raid with Lumoth and Halcyra
 * beside you, their teamwork before the phase, and the phase itself, "Gray
 * Is a Color" (gray-is-a-color.ts).
 */
import {
  RULES,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { PRISMATAIL } from "../../../../../packages/shared/src/raid-prismatail.js";
import type { RaidWarning } from "../../../../../packages/shared/src/raid.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import { prismDistanceToSegment } from "../../raid-prismatail.js";
import type { RaidStoryContext, RaidStoryHint } from "../../raid-story.js";
import { walkTo } from "./ally-moves.js";
import { grayIsAColor } from "./gray-is-a-color.js";
import type { KeeperSeats, StoryKeeper } from "./keeper.js";
import { trickOnCue } from "./trick-on-cue.js";

/** How far from the skylight, and from you, a link still carries the light. */
const REACH = PRISMATAIL.range - 20;
/** A cut must land before the lances do: its charge, and a moment to press. */
const CUT_TAKES = 0.7;

/**
 * The allies' teamwork before the phase, in the order it is tried; anything
 * else moves as a stand-in does (which looks away from a Glare and leaves a
 * lance's lane: raid-prismatail.ts, botHint):
 *
 * 1. their raid tricks (RAID_BOSS_PERKS.prismatail), once a chapter each,
 *    with a line: Lumoth's Radiant Flare as you first take the light,
 *    Halcyra's Skyline Lance as a prism lance locks on you carrying it;
 * 2. one of them stands as a link between the skylight and you.
 */
export function prismellAllies(seats: KeeperSeats): RaidStoryHint {
  const flare = trickOnCue(STORY_LINES.c5Sharing);
  const cut = trickOnCue(STORY_LINES.c5LanesCut);
  /** The last chapter each trick was cued in. */
  const done = { flare: 0, cut: 0 };
  return (ctx, bot, input) => {
    const { arena, boss } = ctx;
    const { raid } = arena;
    if (!seats.allies.includes(bot.id) || !boss) return undefined;
    // A Glare first: its own answer is to turn away from it.
    if (raid.warnings.some((w) => w.kind === "glare")) return undefined;
    const you = arena.heroes().find((p) => p.id === seats.playerId);
    const carrying = !!you && you.hp > 0 && carriesLight(ctx, you);
    if (bot.character === "lumoth") {
      if (carrying && done.flare !== raid.phase) {
        done.flare = raid.phase;
        flare.cue();
      }
      const move = flare.act(ctx, bot, input, boss);
      if (move) return move;
    }
    if (bot.character === "halcyra") {
      if (carrying && done.cut !== raid.phase && lanceAt(ctx, you)) {
        done.cut = raid.phase;
        cut.cue();
      }
      // At you: a lance aimed at you always crosses the way there.
      const move = cut.act(ctx, bot, input, you ?? boss);
      if (move) return move;
    }
    return you && relayToYou(ctx, bot, input, you, seats);
  };
}

/** The light runs to them: a link of the relay ends where they stand. */
const carriesLight = ({ arena }: RaidStoryContext, p: Fighter) =>
  !!arena.raid.lightLinks?.some(
    (l) => Math.hypot(l.tx - p.x, l.ty - p.y) < RULES.radius,
  );

const isLance = (w: RaidWarning) =>
  w.kind === "prism-lance" || w.kind === "refraction";

/** A lance locked on them, with time left to cut it. */
const lanceAt = ({ arena }: RaidStoryContext, p: Fighter) =>
  arena.raid.warnings.some(
    (w) =>
      isLance(w) &&
      w.at - arena.time >= CUT_TAKES &&
      prismDistanceToSegment(p, w, { x: w.tx, y: w.ty }) <=
        w.radius + RULES.radius,
  );

/**
 * One ally (Halcyra, or whoever stands) waits on the line from the skylight
 * to you, inside both reaches, while the shield is up and nothing is about
 * to land. The other one plays on.
 */
function relayToYou(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  you: Fighter,
  { allies }: KeeperSeats,
): Input | undefined {
  const { arena } = ctx;
  if (
    you.hp <= 0 ||
    arena.raid.exposedUntil > arena.time ||
    arena.raid.warnings.length
  )
    return undefined;
  const standing = arena
    .heroes()
    .filter((p) => allies.includes(p.id) && p.hp > 0);
  const link = standing.find((p) => p.character === "halcyra") ?? standing[0];
  if (link !== bot) return undefined;
  const { source } = PRISMATAIL;
  const far = Math.hypot(you.x - source.x, you.y - source.y);
  // Near enough to take it from the skylight yourself: no link is needed.
  if (far <= REACH) return undefined;
  const d = normalize(you.x - source.x, you.y - source.y);
  const at = Math.min(REACH, far / 2);
  return walkTo(
    bot,
    { ...input, basic: false, skill: -1, dash: false },
    { x: source.x + d.x * at, y: source.y + d.y * at },
  );
}

/** Chapter 5's Keeper stage (keepers.ts). */
export const PRISMELL: StoryKeeper = {
  phase: grayIsAColor,
  hint: prismellAllies,
};
