/**
 * Chapter 5's story phase, "Gray Is a Color" (docs/story/chapter-5.md on
 * claude/story-design, section 8; its numbers and what the screen gets of
 * it: packages/shared/src/story/gray-is-a-color.ts). At 5% health Prismell
 * curls up before the sunburst window and turns the Glare all the way up.
 * It won't dim, so its light is carried for it: Halcyra takes it from the
 * skylight, Lumoth holds it halfway, and you hold it on the glass, one pane
 * every second and a half, seven panes.
 *
 * It pushes back with two of its attacks: the Glare (turn your aim off the
 * glass before it flashes; panes neither fill nor empty meanwhile) and
 * three prism lances fanned at you (step into a gap inside your ring). The
 * beam breaks, and the go is lost, when you are blinded, hit by a lance or
 * out of your ring for a second. Nothing starts until you take the light:
 * the beat waits for you.
 */
import {
  RULES,
  blankInput,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  PRISMATAIL,
  prismRayEnd,
} from "../../../../../packages/shared/src/raid-prismatail.js";
import type { RaidWarning } from "../../../../../packages/shared/src/raid.js";
import {
  GRAY_IS_A_COLOR as G,
  facesGlass,
  inGlassRing,
  type GrayIsAColorState,
} from "../../../../../packages/shared/src/story/gray-is-a-color.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { Point } from "../../court-route.js";
import { prismDistanceToSegment } from "../../raid-prismatail.js";
import type { RaidStoryContext, RaidStoryPhase } from "../../raid-story.js";
import { say, walkTo } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "./phase-goes.js";
import { trickOnCue } from "./trick-on-cue.js";

/** How near its spot an ally holds the light. */
const AT_SPOT = 26;
/** How near a lane's middle a raider is hit. */
const LANE = PRISMATAIL.lance.width + RULES.radius;
/** How near Prismell's middle a beam at it stops (px). */
const BODY = 90;

export function grayIsAColor(seats: KeeperSeats): RaidStoryPhase {
  const phase = phaseInGoes(seats, {
    at: G.at,
    of: G.panes,
    opens: STORY_LINES.c5WontDim,
    again: [STORY_LINES.c5Again],
    begin({ arena }) {
      // One skylight for one chain, in an Encore's two-beam chapter too.
      arena.raid.lightSources = [{ ...G.source }];
    },
    go: (ctx) => carryTheLight(ctx, seats),
  });
  // A lane at you may cross Lumoth, who never looks: nobody falls here.
  return { ...phase, keepsUp: [seats.playerId, ...seats.allies] };
}

function carryTheLight(
  first: GoContext,
  { playerId, allies, encore }: KeeperSeats,
): PhaseGo {
  const state: GrayIsAColorState = { held: false };
  first.arena.raid.story!.glass = state;
  const lanes = first.eased && !encore ? 1 : G.lances.count;
  const windup = first.eased && !encore ? G.glare.easedWindup : G.glare.windup;
  const glareEvery = encore ? G.glare.encoreEvery : G.glare.every;
  /** When you first took the light this go: its attacks keep time from then. */
  let takenAt: number | undefined;
  let nextGlare = Infinity;
  let nextFan = Infinity;
  let fans = 0;
  let filled = 0;
  let away = 0;
  const cut = trickOnCue(STORY_LINES.c5LanesCut);

  /** The light as it runs now; true when it reaches you in your ring. */
  const runTheLight = (ctx: GoContext, you: Fighter) => {
    const chain: Point[] = [G.source, ...heldLinks(ctx, allies)];
    const whole = chain.length === 3;
    const reaches = whole && inGlassRing(you);
    if (reaches) chain.push(you);
    if (reaches && ctx.boss && facesGlass(you, you.angle, ctx.boss))
      chain.push(G.glass);
    ctx.arena.raid.lightLinks = chain
      .slice(1)
      .map((to, i) => ({ ...spot(chain[i]!), tx: to.x, ty: to.y, beam: 0 }));
    return reaches;
  };

  const attack = (ctx: GoContext, you: Fighter) => {
    const { arena, boss } = ctx;
    if (!boss) return;
    if (arena.time >= nextGlare - windup) {
      // Where it stands is only where its eye is drawn: raid-prismatail-art.ts
      // opens it 115 px below one this near the wall.
      ctx.warn("glare", G.eye.x, G.eye.y - 115, 1600, windup);
      nextGlare += glareEvery;
      say(ctx, "not-looking", STORY_LINES.c5NotLooking);
    }
    if (arena.time >= nextFan - PRISMATAIL.lance.delay) {
      nextFan += G.lances.every;
      fans++;
      fanLances(ctx, you, lanes);
      if (fans === G.cutFan) cut.cue();
    }
  };

  /** What lands this tick; true when it breaks your beam. */
  const strikes = (ctx: GoContext, you: Fighter) => {
    const { arena, boss } = ctx;
    const { raid } = arena;
    const flash = raid.warnings.find(
      (w) => w.kind === "glare" && w.at <= arena.time,
    );
    let broken = false;
    if (flash && boss) {
      raid.warnings = raid.warnings.filter((w) => w !== flash);
      if (facesGlass(you, you.angle, boss)) {
        raid.blinded = {
          ...raid.blinded,
          [playerId]: arena.time + PRISMATAIL.glare.blind,
        };
        broken = true;
      }
    }
    // By where you stand, not by the health it costs: at 1 health it costs none.
    const hit = raid.warnings.some(
      (w) =>
        w.kind === "prism-lance" &&
        w.at <= arena.time &&
        !you.burrow &&
        laneGap(you, w) <= LANE,
    );
    ctx.land();
    return broken || hit;
  };

  const end = (ctx: GoContext) => {
    const { arena } = ctx;
    if (state.wonAt === undefined || arena.time < state.wonAt + G.ending)
      return;
    ctx.finish(true);
    arena.raid.message = STORY_LINES.c5Dims;
  };

  return {
    step(ctx, dt) {
      const { arena, boss } = ctx;
      const you = arena.heroes().find((p) => p.id === playerId);
      if (!boss || !you) return;
      if (state.wonAt !== undefined) return end(ctx);
      toItsPlace(boss, dt);
      const reaches = runTheLight(ctx, you);
      if (reaches && takenAt === undefined) {
        takenAt = arena.time;
        nextGlare = takenAt + glareEvery;
        nextFan = takenAt + G.lances.every;
      }
      state.held = reaches;
      if (takenAt === undefined) return;
      attack(ctx, you);
      away = inGlassRing(you) ? 0 : away + dt;
      if (strikes(ctx, you) || away >= G.strayed) {
        state.held = false;
        const { blinded } = arena.raid;
        ctx.lose();
        // Every light goes out but the one in your eyes.
        arena.raid.blinded = blinded;
        return;
      }
      if (!reaches || !facesGlass(you, you.angle, boss)) return;
      filled += dt;
      ctx.count(filled / G.paneSeconds);
      if (filled < G.panes * G.paneSeconds) return;
      ctx.clear();
      state.held = false;
      state.wonAt = arena.time;
    },
    botInput(ctx, bot, input) {
      const { boss } = ctx;
      if (!boss) return undefined;
      const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
      if (bot.id === playerId) return carries(ctx, bot, boss, still);
      if (bot.character === "halcyra") {
        const looks = { ...still, ...looksOn(ctx, bot, boss) };
        return (
          cut.act(ctx, bot, still, fanRoot(ctx, boss)) ??
          walkTo(bot, looks, G.links.halcyra)
        );
      }
      // Lumoth: wings shut, its back to Prismell, the whole way through.
      return walkTo(bot, { ...still, ...awayFrom(bot, boss) }, G.links.lumoth);
    },
  };
}

const spot = ({ x, y }: Point): Point => ({ x, y });

/** The allies holding the light, as far as the chain is whole. */
function heldLinks(
  { arena }: RaidStoryContext,
  allies: readonly string[],
): Point[] {
  const holds = (who: keyof typeof G.links) =>
    arena
      .heroes()
      .find(
        (p) =>
          allies.includes(p.id) &&
          p.character === who &&
          p.hp > 0 &&
          Math.hypot(p.x - G.links[who].x, p.y - G.links[who].y) <= AT_SPOT,
      );
  const halcyra = holds("halcyra");
  const lumoth = halcyra && holds("lumoth");
  return [halcyra, lumoth].filter((p) => !!p).map(spot);
}

/** Prismell walks to the glass and faces whoever would pass it by. */
function toItsPlace(boss: Fighter, dt: number) {
  const left = Math.hypot(G.keeper.x - boss.x, G.keeper.y - boss.y);
  const d = normalize(G.keeper.x - boss.x, G.keeper.y - boss.y);
  const step = Math.min(left, G.walk * dt);
  boss.x += d.x * step;
  boss.y += d.y * step;
  boss.angle = left > 1 ? Math.atan2(d.y, d.x) : Math.PI / 2;
}

/** Prism lances from Prismell, the middle one through you, `count` of them. */
function fanLances(ctx: GoContext, you: Fighter, count: number) {
  const { boss } = ctx;
  if (!boss) return;
  const aim = Math.atan2(you.y - boss.y, you.x - boss.x);
  for (let i = 0; i < count; i++) {
    const a = aim + (i - (count - 1) / 2) * G.lances.spread;
    const end = prismRayEnd(boss, {
      x: boss.x + Math.cos(a) * 100,
      y: boss.y + Math.sin(a) * 100,
    });
    Object.assign(
      ctx.warn(
        "prism-lance",
        boss.x,
        boss.y,
        PRISMATAIL.lance.width,
        PRISMATAIL.lance.delay,
      ),
      { tx: end.x, ty: end.y },
    );
  }
}

// ------------------------------------------------------------------ Bots
/** An aim straight away from Prismell. */
const awayFrom = (bot: Fighter, boss: Fighter) => ({
  aimX: bot.x * 2 - boss.x,
  aimY: bot.y * 2 - boss.y,
});

/** Halcyra watches Lumoth's back, and turns from each Glare. */
const looksOn = (ctx: GoContext, bot: Fighter, boss: Fighter) =>
  ctx.arena.raid.warnings.some((w) => w.kind === "glare")
    ? awayFrom(bot, boss)
    : { aimX: G.links.lumoth.x, aimY: G.links.lumoth.y };

/** Where a fan's lanes are nearest each other: down its middle one, at Prismell's side. */
function fanRoot({ arena }: GoContext, boss: Fighter): Point {
  const lanes = arena.raid.warnings.filter((w) => w.kind === "prism-lance");
  const middle = lanes[lanes.length >> 1];
  if (!middle) return boss;
  const d = normalize(middle.tx - boss.x, middle.ty - boss.y);
  return { x: boss.x + d.x * BODY, y: boss.y + d.y * BODY };
}

/** From a lane's middle to a spot. */
const laneGap = (at: Point, w: RaidWarning) =>
  prismDistanceToSegment(at, w, { x: w.tx, y: w.ty });

/** A bot in the player's seat (the balance runs): it carries the light as asked. */
function carries(ctx: GoContext, bot: Fighter, boss: Fighter, still: Input) {
  const { arena } = ctx;
  const glare = arena.raid.warnings.some((w) => w.kind === "glare");
  const aimed = {
    ...still,
    ...(glare ? awayFrom(bot, boss) : { aimX: G.glass.x, aimY: G.glass.y }),
  };
  const lanes = arena.raid.warnings.filter((w) => w.kind === "prism-lance");
  if (!lanes.length || !inGlassRing(bot)) return walkTo(bot, aimed, G.ring);
  if (!lanes.some((w) => laneGap(bot, w) <= LANE)) return aimed;
  const gap = openSpots(lanes).sort(
    (a, b) =>
      Math.hypot(a.x - bot.x, a.y - bot.y) -
      Math.hypot(b.x - bot.x, b.y - bot.y),
  )[0];
  return gap ? walkTo(bot, aimed, gap) : aimed;
}

/** Spots inside your ring that no lane crosses. */
export function openSpots(lanes: readonly RaidWarning[]): Point[] {
  const spots: Point[] = [];
  for (let r = 0; r <= G.ring.radius - 4; r += 12)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const at = {
        x: G.ring.x + Math.cos(a) * r,
        y: G.ring.y + Math.sin(a) * r,
      };
      if (!lanes.some((w) => laneGap(at, w) < LANE + 6)) spots.push(at);
    }
  return spots;
}
