/**
 * Coilemur's and Voltkit's teamwork against the Storm Twins, before their
 * phase (docs/story/chapter-7.md on claude/story-design, section 8), each a
 * move a stand-in doesn't make on its own, in the order it is tried:
 *
 * 1. **Opposite charge to the player:** marked with the other sign, an ally
 *    walks to the player, not to whoever is nearest.
 * 2. **Voltkit springs away** from Coilemur while Polarity marks them both
 *    with one sign.
 * 3. **Their raid tricks on cue** (RAID_BOSS_PERKS), each with its line:
 *    Voltkit takes a Chain Lightning meant for the player; Coilemur's
 *    Electromagnet draws the twins in under a long Link Beam.
 * 4. **Voltkit keeps to Coilemur's tail** while nothing is about to land on
 *    it. It fights on from there.
 *
 * Anything else: undefined, and the ally moves as a stand-in does.
 */
import {
  RULES,
  ULT_SLOT,
  normalize,
  skillReady,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  STORM_TWINS,
  stormSegmentDistance,
} from "../../../../../packages/shared/src/raid-storm-twins.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { RaidStoryContext, RaidStoryHint } from "../../raid-story.js";
import { near, say, walkTo } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";

const { polarity: POLARITY, field: FIELD } = STORM_TWINS;

export const TWINS_ALLIES = {
  /** A Link Beam this long is worth an Electromagnet (px): the twins' orbit is 640 across at most. */
  longBeam: 480,
  /** How close to a twin Coilemur casts it: its pull reaches 250. */
  magnetAt: 190,
  /** How close to the player Voltkit takes the bolt on itself (px). */
  takesAt: 110,
  /** Voltkit's place behind Coilemur, and how far it may stray before it snaps back (px). */
  tail: 62,
  stray: 170,
};

const gap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

/** A raider's live Polarity mark that nothing has answered yet. */
const markOf = ({ arena }: RaidStoryContext, p: Fighter | undefined) =>
  arena.raid.polarities?.find(
    (m) => m.playerId === p?.id && m.until > arena.time && !m.cancelled,
  );

/** The allies' moves for a stage whose player and allies are these. */
export function stormTwinsAllies({
  playerId,
  allies,
}: KeeperSeats): RaidStoryHint {
  return (ctx, bot, input) => {
    if (!allies.includes(bot.id)) return undefined;
    const standing = ctx.arena.heroes().filter((p) => p.hp > 0);
    const player = standing.find((p) => p.id === playerId);
    const coilemur = standing.find(
      (p) => p.character === "coilemur" && allies.includes(p.id),
    );
    const answer = toThePlayer(ctx, bot, input, player);
    if (answer) return answer;
    if (bot === coilemur) return groupHug(ctx, bot, input);
    if (bot.character !== "voltkit") return undefined;
    return (
      springAway(ctx, bot, input, coilemur) ??
      takeTheBolt(ctx, bot, input, player) ??
      keepToTail(ctx, bot, input, coilemur)
    );
  };
}

/** 1: the other sign walks to the player, and stands there till it settles. */
function toThePlayer(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  player: Fighter | undefined,
): Input | undefined {
  const mine = markOf(ctx, bot),
    theirs = markOf(ctx, player);
  if (!player || !mine || !theirs || mine.sign === theirs.sign)
    return undefined;
  if (gap(bot, player) < POLARITY.range * 0.6)
    return { ...input, dx: 0, dy: 0 };
  return walkTo(bot, input, player);
}

/** 2: one sign on both: Voltkit springs off Coilemur's tail. */
function springAway(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  coilemur: Fighter | undefined,
): Input | undefined {
  const mine = markOf(ctx, bot),
    theirs = markOf(ctx, coilemur);
  if (!coilemur || !mine || !theirs || mine.sign !== theirs.sign)
    return undefined;
  if (gap(bot, coilemur) > POLARITY.range + RULES.radius) return undefined;
  const d = normalize(bot.x - coilemur.x || 1, bot.y - coilemur.y);
  return walkTo(bot, input, { x: bot.x + d.x * 200, y: bot.y + d.y * 200 });
}

/** 3: "Zzt! Mine!": beside the player, a Chain Lightning meant for them is Voltkit's. */
function takeTheBolt(
  { arena, ...ctx }: RaidStoryContext,
  bot: Fighter,
  input: Input,
  player: Fighter | undefined,
): Input | undefined {
  const bolt = arena.raid.warnings.find(
    (w) => w.kind === "chain-lightning" && w.targetId === player?.id,
  );
  if (!bolt || !player) return undefined;
  if (gap(bot, player) > TWINS_ALLIES.takesAt)
    return walkTo(bot, input, player);
  bolt.targetId = bot.id;
  say({ arena, ...ctx }, bolt.id, STORY_LINES.c7Mine);
  return { ...input, dx: 0, dy: 0 };
}

/** 3: "Everybody, group hug!": the Electromagnet, under a long Link Beam. */
function groupHug(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
): Input | undefined {
  const { arena } = ctx;
  const beam =
    arena.raid.stormBeam ??
    arena.raid.warnings.find((w) => w.kind === "link-beam");
  const twins = arena.players.filter((p) => p.raidBoss && p.hp > 0);
  if (
    !beam ||
    twins.length < 2 ||
    gap(twins[0], twins[1]) < TWINS_ALLIES.longBeam ||
    !skillReady(bot, ULT_SLOT, arena.time)
  )
    return undefined;
  const nearest = twins.sort((a, b) => gap(a, bot) - gap(b, bot))[0];
  if (gap(nearest, bot) > TWINS_ALLIES.magnetAt)
    return walkTo(bot, input, nearest);
  say(ctx, `hug-${Math.floor(arena.time / 10)}`, STORY_LINES.c7GroupHug);
  return { ...input, dx: 0, dy: 0, skill: ULT_SLOT };
}

/** 4: Voltkit, stuck to Coilemur's tail, while nothing is coming its way. */
function keepToTail(
  { arena }: RaidStoryContext,
  bot: Fighter,
  input: Input,
  coilemur: Fighter | undefined,
): Input | undefined {
  if (!coilemur || gap(bot, coilemur) < TWINS_ALLIES.stray) return undefined;
  const { raid } = arena;
  const beam = raid.stormBeam?.points;
  const busy =
    raid.warnings.some(
      (w) =>
        near(bot, w) ||
        stormSegmentDistance(bot, w, { x: w.tx, y: w.ty }) <
          w.radius + RULES.radius + 25,
    ) ||
    beam
      ?.slice(1)
      .some((p, i) => stormSegmentDistance(bot, beam[i], p) < 110) ||
    raid.stormFields?.some((f) => gap(bot, f) < FIELD.radius + 60) ||
    arena.heroes().some((p) => p.hp <= 0 && raid.downed[p.id]) ||
    !!raid.polarities?.length;
  if (busy) return undefined;
  const behind = coilemur.angle + Math.PI;
  return walkTo(bot, input, {
    x: coilemur.x + Math.cos(behind) * TWINS_ALLIES.tail,
    y: coilemur.y + Math.sin(behind) * TWINS_ALLIES.tail,
  });
}
