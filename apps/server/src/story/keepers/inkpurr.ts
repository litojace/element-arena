/**
 * Chapter 3's Keeper stage, Inkpurr (docs/story/chapter-3.md, section 8):
 * what its allies do before the phase. The phase itself, "Lights On", is
 * inkpurr/lights-on.ts.
 *
 * The allies play as the raid's stand-ins do (raid-gloomshade.ts) but for
 * three things:
 *
 * 1. **They never guess.** While the copies are out an ally hits only the
 *    body the player is hitting, or the real one once it is revealed or
 *    casts its shadow in a light; a stand-in picks a body, and a wrong one
 *    curses it.
 * 2. **They wait in the light:** until then they stand in the lantern light
 *    nearest the player.
 * 3. **Their raid tricks, on cue** (RAID_PERKS), each with its callout:
 *    Duskveil's Haunted Lantern and Shadopus's Ink Cloud.
 */
import {
  CHARACTERS,
  skillReady,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { GloomshadeArena } from "../../raid-gloomshade.js";
import type { RaidStoryContext, RaidStoryHint } from "../../raid-story.js";
import type { Point } from "../../court-route.js";
import { say, walkTo } from "./ally-moves.js";
import { lightsOn } from "./inkpurr/lights-on.js";
import type { KeeperSeats, StoryKeeper } from "./keeper.js";

/** The player aims this close to a body: it is the one they are hitting. */
const AIMED_AT = 110;
/** How close an ally comes to the body it hits. */
const HITS_FROM = 150;
/** Where in a lantern's light an ally waits, from its middle. */
const WAITS_AT = 60;
/** Haunted Lantern: how near a lit lantern's light the real one drifts, and seconds between two. */
const HANGS_NEAR = 130;
const HANGS_EVERY = 25;
const HANGS_FROM = 420;

const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const slotOf = (p: Fighter, skill: string) =>
  CHARACTERS[p.character].skills.findIndex((s) => s.id === skill);

export function inkpurrAllies({
  playerId,
  allies,
}: Pick<KeeperSeats, "playerId" | "allies">): RaidStoryHint {
  let hungAt = -HANGS_EVERY;
  return (ctx, bot, input) => {
    if (!allies.includes(bot.id) || !ctx.boss) return undefined;
    const room = ctx.arena as GloomshadeArena;
    const { raid, time } = room;
    if (bot.character === "shadopus") {
      const gone = vanish(ctx, bot, input);
      if (gone) return gone;
    }
    // It keeps its lantern for the copies.
    if (raid.phase > 1 && input.skill === slotOf(bot, "haunted-lantern"))
      input.skill = -1;
    if (!raid.decoys?.length) return undefined;
    // Its line once the lantern is up: the raid's own message comes with it.
    const since = time - hungAt;
    if (bot.character === "duskveil" && since > 0 && since < 1)
      say(ctx, `lantern-${hungAt}`, STORY_LINES.c3LanternUp);
    if (
      bot.character === "duskveil" &&
      time - hungAt >= HANGS_EVERY &&
      canReveal(ctx, bot)
    ) {
      hungAt = time;
      const { x, y } = ctx.boss;
      return {
        ...input,
        skill: slotOf(bot, "haunted-lantern"),
        aimX: x,
        aimY: y,
      };
    }
    const go = (x: number, y: number, away: boolean) =>
      walkTo(
        bot,
        input,
        away ? { x: 2 * bot.x - x, y: 2 * bot.y - y } : { x, y },
      );
    return (
      room.mustMove(bot, input, go) ??
      withThePlayer(ctx, bot, input, playerId, room)
    );
  };
}

/** Shadopus's trick: Inkpurr winds up on it, and it isn't there. */
function vanish(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
): Input | undefined {
  const { raid, time } = ctx.arena;
  const slot = slotOf(bot, "ink-cloud");
  if (
    !raid.warnings.some((w) => w.targetId === bot.id) ||
    !skillReady(bot, slot, time)
  )
    return undefined;
  say(ctx, `gone-${raid.phase}`, STORY_LINES.c3Gone);
  return { ...input, skill: slot, basic: false };
}

/** Duskveil's trick: the real one is by a lit lantern, within its throw. */
function canReveal({ arena, boss }: RaidStoryContext, bot: Fighter) {
  const { raid, time } = arena;
  return (
    !!boss &&
    (raid.revealUntil ?? 0) <= time &&
    skillReady(bot, slotOf(bot, "haunted-lantern"), time) &&
    far(bot, boss) < HANGS_FROM &&
    (raid.lanterns ?? []).some((l) => l.lit && far(l, boss) < HANGS_NEAR + 150)
  );
}

/** The copies are out: the body the player hits, or a wait in the light. */
function withThePlayer(
  { arena, boss }: RaidStoryContext,
  bot: Fighter,
  input: Input,
  playerId: string,
  room: GloomshadeArena,
): Input {
  const { raid, time } = arena;
  const player = arena.heroes().find((p) => p.id === playerId);
  const known =
    !!boss && ((raid.revealUntil ?? 0) > time || room.lit(boss.x, boss.y));
  const aimed =
    player?.lastInput.basic &&
    [...(boss ? [boss] : []), ...(raid.decoys ?? [])].find(
      (b) =>
        far(b, { x: player.lastInput.aimX, y: player.lastInput.aimY }) <
        AIMED_AT,
    );
  const body = known ? boss : aimed;
  if (body) {
    const hit = {
      ...input,
      skill: -1,
      basic: far(body, bot) < 420,
      aimX: body.x,
      aimY: body.y,
    };
    return far(body, bot) > HITS_FROM
      ? walkTo(bot, hit, body)
      : { ...hit, dx: 0, dy: 0 };
  }
  const wait = { ...input, skill: -1, basic: false, dash: false };
  const near = player ?? bot;
  const lamp = (raid.lanterns ?? [])
    .filter((l) => l.lit)
    .sort((a, b) => far(a, near) - far(b, near))[0];
  if (!lamp) return { ...wait, dx: 0, dy: 0 };
  return far(lamp, bot) > WAITS_AT
    ? walkTo(bot, wait, lamp)
    : { ...wait, dx: 0, dy: 0 };
}

/**
 * On the trail against its solo raid (docs/story-chapter-3.md, "Balance"). At
 * the everyday health (STORY_KEEPER, ×1.7) and hits it was the one Keeper
 * with no danger in it: in a middling game nobody dropped under 80% health.
 * Gentler than bots can show: they step out of every warned attack.
 */
const TRAIL = { health: 2.1, damage: 1.6 };

/**
 * Its Encore against its solo raid (docs/story-chapter-3.md, "Balance"). At
 * the everyday ×1 the human-like bot won 97%; more health alone made the
 * fight long before it made it hard (×2.4: 71%, 330 s), so it hits harder
 * too: 66%, 245 s. No hit takes a full-health fighter down: the hardest, a
 * lunge at full rage, is 87% of the lightest champion's health. (Health is on
 * top of a raid for two, GLOOMSHADE.health: change it there, measure here.)
 */
const ENCORE = { health: 2.07, damage: 1.6 };

/** Chapter 3's Keeper stage (keepers.ts). */
export const INKPURR: StoryKeeper = {
  phase: lightsOn,
  hint: inkpurrAllies,
  health: { trail: TRAIL.health, encore: ENCORE.health },
  damage: { trail: TRAIL.damage, encore: ENCORE.damage },
};
