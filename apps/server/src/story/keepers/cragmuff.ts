/**
 * Chapter 1's story phase, "Hold the Mountain" (docs/story/03-chapter-1.md,
 * "T8"): at 5% health Cragmuff stops fighting, walks to its spot and
 * braces there, its back turned. A Shared Meteor twice the usual size forms on it and
 * takes eight seconds to fall. Two seconds in the first ally walks into the
 * circle and sits; four seconds in, the second. The last place is the
 * player's: nothing says so. If they walk in, it lands split four ways,
 * nobody falls, and the stage is won ("Cragmuff sits down."). If not, it
 * lands on the three of them, they stagger and stand, and the circle forms
 * again, and an ally nudges the player in its own words (NUDGE_LINES; each
 * go is a `try`: the client's cue for the allies' look and, on the third,
 * the answer arrow). It can't be lost and the player can't be
 * hurt outside it: the beat waits for them. Whoever is down when it begins
 * stands up (this session's choice: nobody can be revived while the allies
 * sit, and a player left down would wait forever).
 */
import {
  RULES,
  blankInput,
  skillReady,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { GRUMBLECRAG } from "../../../../../packages/shared/src/raid.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import { raidChargeKind } from "../../raid-ai.js";
import type {
  RaidStoryContext,
  RaidStoryCues,
  RaidStoryHint,
  RaidStoryPhase,
} from "../../raid-story.js";
import {
  freeFromWalls,
  near,
  say,
  standEveryone,
  walkRound,
  walkTo,
} from "./ally-moves.js";
import type { StoryKeeper } from "./keeper.js";

/** The phase's numbers, from the design (03-chapter-1.md, "T8"). */
export const HOLD_THE_MOUNTAIN = {
  /** It begins at this share of Cragmuff's health. */
  at: 0.05,
  /**
   * Where Cragmuff braces, its back turned and its horns against the centre
   * pillar (OBSTACLES: it ends at y 510), between the lower pair (x 580 and
   * 1020). Against the north wall (y 150), and even at y 300, it, its circle
   * and the allies' plates sat under a phone's raid HUD whenever the player
   * stood south of it, where the follow camera shows the court's lower part
   * (LEAD's review, 19 Dec 2026); here they stay below the HUD wherever the
   * player stands.
   */
  brace: { x: 800, y: 560 },
  /** Where a bot in the player's seat walks in (the balance runs): below Cragmuff, in the circle. */
  walkIn: { x: 800, y: 680 },
  /** How fast it walks there (px/s). */
  walk: 140,
  /** The circle: twice the Shared Meteor's size, and its fall. */
  radius: GRUMBLECRAG.share.radius * 2,
  fall: 8,
  /** When each ally walks in, after the circle forms (s). */
  allyAt: [2, 4],
  /** A pause after a landing that missed the player, before the next circle. */
  again: 2,
  /** Whoever is down when it begins stands up with this share of health. */
  standsAt: 0.5,
} as const;

/** The phase for a stage whose player and allies are these fighters. */
export function holdTheMountain(
  playerId: string,
  allies: readonly string[],
): RaidStoryPhase {
  const n = HOLD_THE_MOUNTAIN;
  let circleAt: number | undefined;
  let nextCircle: number | undefined;
  /** Each ally's place in the circle, beside Cragmuff (between the pillars). */
  const seats = [-110, 110].map((dx) => ({
    x: n.brace.x + dx,
    y: n.brace.y + 60,
  }));
  const stepTo = walkRound();
  const circle = (ctx: RaidStoryContext) =>
    ctx.arena.raid.warnings.find((w) => w.kind === "share");
  const form = (ctx: RaidStoryContext) => {
    const boss = ctx.boss;
    if (!boss) return;
    const w = ctx.warn("share", boss.x, boss.y, n.radius, n.fall);
    w.targetId = boss.id;
    circleAt = ctx.arena.time;
    nextCircle = undefined;
  };
  const land = (ctx: RaidStoryContext) => {
    const { arena } = ctx;
    const w = circle(ctx)!;
    arena.raid.warnings = arena.raid.warnings.filter((q) => q !== w);
    circleAt = undefined;
    const inside = arena
      .heroes()
      .filter(
        (p) =>
          p.hp > 0 &&
          Math.hypot(p.x - w.x, p.y - w.y) < w.radius + RULES.radius,
      );
    // Split with Cragmuff too: a small hit on each, and nobody falls.
    const each = GRUMBLECRAG.share.damage / (inside.length + 1);
    for (const p of inside) ctx.hit(p, Math.min(each, p.hp * 0.4));
    arena.event("raid-impact", w, 0xffbd6a, undefined, w.targetId);
    arena.events[arena.events.length - 1].raidRadius = w.radius;
    if (inside.some((p) => p.id === playerId)) {
      ctx.finish(true);
      arena.raid.message = STORY_LINES.sitsDown;
      return;
    }
    if (arena.raid.story) arena.raid.story.tries++;
    arena.raid.message = nudgeLine(arena.raid.story?.tries ?? 1);
    nextCircle = arena.time + n.again;
  };
  return {
    at: n.at,
    begin(ctx) {
      circleAt = undefined;
      nextCircle = undefined;
      ctx.arena.raid.message = STORY_LINES.notLooking;
      // The fight's closing ring (chapter 3 at peril 3) stops with it: no
      // warning but the circle (03-chapter-1.md, "It stops").
      ctx.arena.raid.closingRadius = undefined;
      standEveryone(ctx.arena, n.standsAt);
    },
    step(ctx, dt) {
      const { arena, boss } = ctx;
      if (!boss) return;
      freeFromWalls(arena);
      const far = Math.hypot(n.brace.x - boss.x, n.brace.y - boss.y);
      if (far > 4) {
        // It turns its back and walks to its spot.
        const d = normalize(n.brace.x - boss.x, n.brace.y - boss.y);
        const step = Math.min(far, n.walk * dt);
        boss.x += d.x * step;
        boss.y += d.y * step;
        boss.angle = Math.atan2(d.y, d.x);
        return;
      }
      boss.angle = -Math.PI / 2;
      if (circleAt === undefined && (nextCircle ?? 0) <= arena.time) form(ctx);
      const w = circle(ctx);
      if (!w) return;
      w.sharers = arena
        .heroes()
        .filter(
          (p) =>
            p.hp > 0 &&
            Math.hypot(p.x - w.x, p.y - w.y) < w.radius + RULES.radius,
        ).length;
      if (arena.time >= w.at) land(ctx);
    },
    botInput(ctx, bot: Fighter, input: Input) {
      const i = allies.indexOf(bot.id);
      // A bot in the player's seat (the balance runs) walks in as a person
      // would, round the Coliseum's pillars.
      if (i < 0) {
        const w = circle(ctx);
        if (!w) return undefined;
        const inside =
          Math.hypot(bot.x - w.x, bot.y - w.y) < w.radius - RULES.radius;
        // It walks, and nothing else: no skill or dash carries it off.
        const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
        if (inside) return still;
        const d = stepTo(bot, n.walkIn);
        return { ...still, dx: d.x, dy: d.y };
      }
      // The allies hold still until their moment, then walk in and sit.
      // Once it has landed without the player, they look at them (their
      // aim turns them: the design's "the second time the allies look at
      // you").
      const player = ctx.arena.players.find((p) => p.id === playerId);
      const look =
        player && (ctx.arena.raid.story?.tries ?? 0) >= 1
          ? { aimX: player.x, aimY: player.y }
          : { aimX: input.aimX, aimY: input.aimY };
      const out = { ...blankInput(), ...look };
      const due =
        circleAt !== undefined &&
        ctx.arena.time >= circleAt + (n.allyAt[i] ?? 0);
      if (!due) return out;
      const at = seats[i] ?? seats[0];
      if (Math.hypot(at.x - bot.x, at.y - bot.y) < 12) {
        // Sat down in the circle: its line, the first time (SEATED_LINES).
        const line = SEATED_LINES[bot.character];
        if (line && circle(ctx)) say(ctx, `seated-${bot.id}`, line);
        return out;
      }
      const d = stepTo(bot, at);
      return { ...out, dx: d.x, dy: d.y };
    },
  };
}

/**
 * What the allies say when the phase's circle lands without the player, by
 * go (the first, then every one after): their own voices, never a narrator
 * (the story review "The Eighth Note", point 3).
 */
const NUDGE_LINES = [STORY_LINES.roomForOne, STORY_LINES.comingOrWhat];
export const nudgeLine = (tries: number) =>
  NUDGE_LINES[Math.min(NUDGE_LINES.length, Math.max(1, tries)) - 1];

/**
 * The line on the first Shared Meteor of each raid chapter that has one,
 * in order (03-chapter-1.md, "T8": the meteor comes back, and the allies
 * make room a little more each time), and whose it is: an ally who is down
 * says nothing (the issue #1673, 24 Dec).
 *
 * - `marked`: the line is about the meteor on its speaker, so the cue aims
 *   the meteor at them and the line waits for the one that marks them. A
 *   meteor that comes while they are down marks whoever the raid picks and
 *   passes without it.
 * - otherwise it is the chapter's first meteor's: with its speaker down the
 *   line is skipped, and the lines after it still come.
 *
 * Cragmuff's first chapter has none (`raidPattern`), so the first is
 * chapter 2's, Terradon's: the stage's first Shared Meteor lands on
 * Terradon while you watch (the mechanic is a story beat before a rule).
 */
interface MeteorLine {
  chapter: number;
  by: Fighter["character"];
  line: string;
  marked?: boolean;
}
export const METEOR_LINES: readonly MeteorLine[] = [
  {
    chapter: 2,
    by: "terradon",
    line: STORY_LINES.meteorShare,
    marked: true,
  },
  { chapter: 3, by: "wombolder", line: STORY_LINES.meteorSquish },
];

/**
 * Cragmuff's story cues before its phase: who a Shared Meteor marks and
 * what is said when one forms (METEOR_LINES). One line a meteor, the
 * earliest that is due.
 */
export function cragmuffCues(
  _playerId: string,
  allies: readonly string[],
): RaidStoryCues {
  /** The lines said or skipped. */
  const done = new Set<MeteorLine>();
  /** A line's speaker, if they are an ally here and on their feet. */
  const speaker = (m: MeteorLine, among: readonly Fighter[]) =>
    among.find(
      (p) => allies.includes(p.id) && p.character === m.by && p.hp > 0,
    );
  const due = (chapter: number) =>
    METEOR_LINES.filter((m) => !done.has(m) && m.chapter <= chapter);
  return {
    target(ctx, kind, alive) {
      if (kind !== "share") return undefined;
      for (const m of due(ctx.arena.raid.phase)) {
        const on = m.marked && speaker(m, alive);
        if (on) return on;
      }
      return undefined;
    },
    shared(ctx, w) {
      const { raid, players } = ctx.arena;
      for (const m of due(raid.phase)) {
        const by = speaker(m, players);
        // A marked line waits for its meteor; a chapter's has this one.
        if (m.marked && (!by || by.id !== w.targetId)) continue;
        done.add(m);
        if (!by) continue;
        raid.message = m.line;
        return;
      }
    },
  };
}

/**
 * Cragmuff's story hint (04-systems.md, section 3a): the allies' teamwork
 * before the phase, each a move a stand-in doesn't make on its own, in the
 * order it is tried:
 *
 * 1. **Bait the charge into a pillar:** an ally the charge winds up at
 *    stands on the far side of the nearest standing pillar from Cragmuff
 *    while the charge still follows it; once the lane locks, it steps aside
 *    as any stand-in does.
 * 2. **The allies' raid tricks on cue** (RAID_PERKS, by champion: ALLY_TRICKS
 *    below), each with its callout line.
 *
 * Anything else: undefined, and the ally moves as a stand-in does.
 */
export function cragmuffAllies(
  playerId: string,
  allies: readonly string[],
): RaidStoryHint {
  return (ctx, bot, input) => {
    if (!allies.includes(bot.id) || !ctx.boss) return undefined;
    return (
      baitTheCharge(ctx, bot, input) ??
      ALLY_TRICKS[bot.character]?.(ctx, bot, input, playerId)
    );
  };
}

/** Trick 1: an ally the charge winds up at stands behind a pillar. */
function baitTheCharge(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
): Input | undefined {
  const { arena, boss } = ctx;
  if (!boss) return undefined;
  const charge = arena.raid.warnings.find(
    (w) =>
      raidChargeKind(w.kind) &&
      w.targetId === bot.id &&
      (w.lockAt === undefined || arena.time < w.lockAt),
  );
  if (!charge) return undefined;
  const pillar = nearestPillar(ctx, bot);
  if (!pillar) return undefined;
  const away = normalize(pillar.x - boss.x, pillar.y - boss.y);
  return walkTo(bot, input, {
    x: pillar.x + away.x * BAIT_BEHIND,
    y: pillar.y + away.y * BAIT_BEHIND,
  });
}

type AllyTrick = (
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  playerId: string,
) => Input | undefined;

/**
 * The allies' tricks against Cragmuff, by champion (RAID_PERKS: Terradon's
 * Stone shell, Wombolder's Burrow Rush). A champion without one here plays
 * as a stand-in.
 */
const ALLY_TRICKS: Partial<Record<Fighter["character"], AllyTrick>> = {
  // "Stops a charge head-on": the raid's own rule (a Terradon in the
  // charge's way stops it). When the lane locks on the player, it steps
  // into it, between Cragmuff and them.
  terradon(ctx, bot, input, playerId) {
    const { arena, boss } = ctx;
    const charge = arena.raid.warnings.find(
      (w) =>
        raidChargeKind(w.kind) &&
        w.targetId === playerId &&
        w.lockAt !== undefined &&
        arena.time >= w.lockAt,
    );
    if (!charge || !boss) return undefined;
    say(ctx, charge.id, STORY_LINES.terradonBlocks);
    return walkTo(bot, input, {
      x: boss.x + (charge.tx - boss.x) * BLOCK_AT,
      y: boss.y + (charge.ty - boss.y) * BLOCK_AT,
    });
  },
  // "Charge Cragmuff into a pillar for 25 extra stagger": with Burrow Rush
  // ready and Cragmuff by a standing pillar, it gets round to the far side
  // and rams it in. Not while anything is about to land on it.
  wombolder(ctx, bot, input) {
    const { arena, boss } = ctx;
    if (
      !boss ||
      arena.raid.warnings.some((w) => w.kind !== "share" && near(bot, w))
    )
      return undefined;
    if (!skillReady(bot, RAM_SLOT, arena.time)) return undefined;
    const pillar = nearestPillar(ctx, boss);
    if (!pillar || Math.hypot(pillar.x - boss.x, pillar.y - boss.y) > RAM_REACH)
      return undefined;
    const from = normalize(boss.x - pillar.x, boss.y - pillar.y);
    const spot = {
      x: boss.x + from.x * RAM_FROM,
      y: boss.y + from.y * RAM_FROM,
    };
    if (Math.hypot(spot.x - bot.x, spot.y - bot.y) > 40)
      return walkTo(bot, input, spot);
    say(ctx, `ram-${Math.floor(arena.time / 10)}`, STORY_LINES.wombolderRams);
    return {
      ...input,
      dx: 0,
      dy: 0,
      skill: RAM_SLOT,
      aimX: boss.x,
      aimY: boss.y,
    };
  },
};

/** The nearest standing pillar to a fighter, if any stands. */
function nearestPillar(ctx: RaidStoryContext, to: Fighter) {
  const pillars = ctx.arena.raid.pillars.filter((p) => !p.broken);
  if (!pillars.length) return undefined;
  return pillars.reduce((best, p) =>
    Math.hypot(p.x - to.x, p.y - to.y) <
    Math.hypot(best.x - to.x, best.y - to.y)
      ? p
      : best,
  );
}
/**
 * What an ally says the first time it sits down in the phase's circle
 * (03-chapter-1.md, "T8": Wombolder walks in, sits against the wall,
 * "Scoot over."), by champion; an ally not here sits quietly.
 */
const SEATED_LINES: Partial<Record<Fighter["character"], string>> = {
  wombolder: STORY_LINES.scootOver,
};
/** Where on the lane, from Cragmuff, Terradon stands to meet the charge. */
const BLOCK_AT = 0.35;
/** Burrow Rush: Wombolder's first skill, its reach for the ram, and where it rams from. */
const RAM_SLOT = 0;
const RAM_REACH = 240;
const RAM_FROM = 190;
/** How far behind a pillar, from its middle, an ally stands to bait the charge. */
const BAIT_BEHIND = 150;

/** Chapter 1's Keeper stage (keepers.ts). */
export const CRAGMUFF: StoryKeeper = {
  phase: ({ playerId, allies }) => holdTheMountain(playerId, allies),
  cues: ({ playerId, allies }) => cragmuffCues(playerId, allies),
  hint: ({ playerId, allies }) => cragmuffAllies(playerId, allies),
};
