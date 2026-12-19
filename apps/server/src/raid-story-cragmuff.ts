/**
 * Chapter 1's story phase, "Hold the Mountain" (docs/story/03-chapter-1.md,
 * "T8"): at 5% health Cragmuff stops fighting, walks to the north wall and
 * braces against it. A Shared Meteor twice the usual size forms on it and
 * takes eight seconds to fall. Two seconds in the first ally walks into the
 * circle and sits; four seconds in, the second. The last place is the
 * player's: nothing says so. If they walk in, it lands split four ways,
 * nobody falls, and the stage is won ("Cragmuff sits down."). If not, it
 * lands on the three of them, they stagger and stand, and the circle forms
 * again (each go is a `try`: the client's cue for the allies' look and, on
 * the third, the answer arrow). It can't be lost and the player can't be
 * hurt outside it: the beat waits for them. Whoever is down when it begins
 * stands up (this session's choice: nobody can be revived while the allies
 * sit, and a player left down would wait forever).
 */
import {
  OBSTACLES,
  RULES,
  blankInput,
  blocked,
  normalize,
  type Fighter,
  type Input,
} from "../../../packages/shared/src/index.js";
import { GRUMBLECRAG } from "../../../packages/shared/src/raid.js";
import { raidChargeKind } from "./raid-ai.js";
import type {
  RaidStoryContext,
  RaidStoryHint,
  RaidStoryPhase,
} from "./raid-story.js";

/** The phase's numbers, from the design (03-chapter-1.md, "T8"). */
export const HOLD_THE_MOUNTAIN = {
  /** It begins at this share of Cragmuff's health. */
  at: 0.05,
  /** Where Cragmuff braces: the north wall's middle. */
  wall: { x: 800, y: 150 },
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

/** The lane above the Coliseum's pillars (they start at y 240: OBSTACLES). */
const LANE = 190;
/** The nearest x from which the way up to the lane is clear of every pillar. */
function clearColumn(x: number) {
  const blocked = OBSTACLES.map((o) => [
    o.x - RULES.radius - 8,
    o.x + o.w + RULES.radius + 8,
  ]);
  if (!blocked.some(([a, b]) => x > a && x < b)) return x;
  const edges = blocked
    .flat()
    .filter((e) => !blocked.some(([a, b]) => e > a && e < b));
  return edges.reduce((best, e) =>
    Math.abs(e - x) < Math.abs(best - x) ? e : best,
  );
}

/** Move a fighter caught in a wall to the nearest open spot. */
function unstick(p: Fighter) {
  for (let reach = 8; reach <= 240; reach += 8)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = p.x + Math.cos(a) * reach,
        y = p.y + Math.sin(a) * reach;
      if (!blocked(x, y)) {
        p.x = x;
        p.y = y;
        return;
      }
    }
}

/** The phase for a stage whose player and allies are these fighters. */
export function holdTheMountain(
  playerId: string,
  allies: readonly string[],
): RaidStoryPhase {
  const n = HOLD_THE_MOUNTAIN;
  let circleAt: number | undefined;
  let nextCircle: number | undefined;
  /** Each ally's place in the circle, against the wall, beside Cragmuff. */
  const seat = (i: number) => ({
    x: n.wall.x + (i === 0 ? -110 : 110),
    y: n.wall.y + 60,
  });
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
      arena.raid.message = "Cragmuff sits down.";
      return;
    }
    if (arena.raid.story) arena.raid.story.tries++;
    arena.raid.message = "It lands on them. They stand, and it forms again.";
    nextCircle = arena.time + n.again;
  };
  return {
    at: n.at,
    begin(ctx) {
      circleAt = undefined;
      nextCircle = undefined;
      ctx.arena.raid.message = "It isn't looking at you anymore.";
      // The fighting stops: whoever is down gets up (nobody kneels to
      // revive in this phase, and it waits for the player on their feet).
      for (const p of ctx.arena.heroes())
        if (p.hp <= 0) ctx.arena.standUp(p, n.standsAt);
    },
    step(ctx, dt) {
      const { arena, boss } = ctx;
      if (!boss) return;
      // A raider caught inside a pillar (one that stood again at a chapter
      // change) can't walk out on its own: step it to the nearest open spot,
      // or the beat would wait forever.
      arena.walls();
      for (const p of arena.heroes()) if (blocked(p.x, p.y)) unstick(p);
      const far = Math.hypot(n.wall.x - boss.x, n.wall.y - boss.y);
      if (far > 4) {
        // It turns its back and walks to the wall.
        const d = normalize(n.wall.x - boss.x, n.wall.y - boss.y);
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
      // would, round the Coliseum's pillars: along a clear column to the
      // lane above them, then along it into the circle.
      if (i < 0) {
        const w = circle(ctx);
        if (!w) return undefined;
        const inside =
          Math.hypot(bot.x - w.x, bot.y - w.y) < w.radius - RULES.radius;
        // It walks, and nothing else: no skill or dash carries it off.
        const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
        if (inside) return still;
        const free = clearColumn(bot.x);
        const goal =
          bot.y > LANE + 10
            ? Math.abs(free - bot.x) > 6
              ? { x: free, y: bot.y }
              : { x: free, y: LANE }
            : { x: w.x, y: LANE };
        const d = normalize(goal.x - bot.x, goal.y - bot.y);
        return { ...still, dx: d.x, dy: d.y };
      }
      // The allies hold still until their moment, then walk in and sit.
      const out = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
      const due =
        circleAt !== undefined &&
        ctx.arena.time >= circleAt + (n.allyAt[i] ?? 0);
      if (!due) return out;
      const at = seat(i);
      if (Math.hypot(at.x - bot.x, at.y - bot.y) < 12) return out;
      const d = normalize(at.x - bot.x, at.y - bot.y);
      return { ...out, dx: d.x, dy: d.y };
    },
  };
}

/**
 * Cragmuff's story hint (04-systems.md, section 3a): an ally the charge is
 * winding up at baits it into a pillar. While the charge still follows it,
 * it stands on the far side of the nearest standing pillar from Cragmuff, so
 * the lane runs through the pillar; once the lane locks, it steps aside as
 * any stand-in does (the hint gives way to RaidArena's own dodge).
 */
export function baitTheCharge(allies: readonly string[]): RaidStoryHint {
  return (ctx, bot, input) => {
    if (!allies.includes(bot.id) || !ctx.boss) return undefined;
    const { arena, boss } = ctx;
    const charge = arena.raid.warnings.find(
      (w) =>
        raidChargeKind(w.kind) &&
        w.targetId === bot.id &&
        (w.lockAt === undefined || arena.time < w.lockAt),
    );
    if (!charge) return undefined;
    const pillars = arena.raid.pillars.filter((p) => !p.broken);
    if (!pillars.length) return undefined;
    const pillar = pillars.reduce((best, p) =>
      Math.hypot(p.x - bot.x, p.y - bot.y) <
      Math.hypot(best.x - bot.x, best.y - bot.y)
        ? p
        : best,
    );
    const away = normalize(pillar.x - boss.x, pillar.y - boss.y);
    const spot = {
      x: Math.max(
        90,
        Math.min(RULES.width - 90, pillar.x + away.x * BAIT_BEHIND),
      ),
      y: Math.max(
        90,
        Math.min(RULES.height - 90, pillar.y + away.y * BAIT_BEHIND),
      ),
    };
    if (Math.hypot(spot.x - bot.x, spot.y - bot.y) < 14)
      return { ...input, dx: 0, dy: 0 };
    const d = normalize(spot.x - bot.x, spot.y - bot.y);
    return { ...input, dx: d.x, dy: d.y };
  };
}
/** How far behind a pillar, from its middle, an ally stands to bait the charge. */
const BAIT_BEHIND = 150;
