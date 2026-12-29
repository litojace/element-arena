/**
 * How a climber's stand-in uses its Dash and the skills that carry it (Spire only; raids
 * and the story keep their own hands). The raids' brain walks a stand-in out
 * of a drawn attack, and its fighting brain then charged it straight back at
 * the boss: the eight close-range champions lost nearly every climb of zones
 * 3 and 7 that way (29 Dec 2026).
 */
import {
  RULES,
  type Ability,
  type AbilityKind,
  type Fighter,
  type Input,
  type Vec,
} from "../../../packages/shared/src/index.js";
import type { RaidWarning } from "../../../packages/shared/src/raid.js";
import { raidShapeHits, raidShapeOf } from "./raid-ai.js";

/** Skills that carry their caster toward the aim, up to `range`. */
const CARRIES: ReadonlySet<AbilityKind> = new Set<AbilityKind>([
  "rush",
  "surf",
  "leap",
  "blink",
  "grapple",
]);
/** These stop at the aim; the others go their whole range. */
const STOPS_AT_AIM: ReadonlySet<AbilityKind> = new Set<AbilityKind>([
  "leap",
  "blink",
  "grapple",
  "counter",
]);
/** Room kept past a drawn shape's edge: what the raids' brain keeps. */
const CLEAR = RULES.radius + 12;
/** A Dash's length, with the run it goes over into. */
const DASHED = RULES.dashSpeed * RULES.dashDuration + 40;
/** How finely a move's way is looked at (px). */
const STEP = 40;

/** How far `ability` carries its caster toward an aim `away` px off (0: it stays). */
export function carriedBy(ability: Ability, away: number): number {
  const reach = CARRIES.has(ability.kind)
    ? ability.range
    : ability.kind === "counter"
      ? (ability.lunge ?? 0)
      : 0;
  return STOPS_AT_AIM.has(ability.kind) ? Math.min(reach, away) : reach;
}

/** Is a fighter standing here inside something that hurts? */
export type Danger = (x: number, y: number) => boolean;

/** The boss's drawn attacks that are answered by standing elsewhere. */
export const drawnDangers = (warnings: readonly RaidWarning[]): Danger[] =>
  warnings
    .filter((w) => ["circle", "line", "cone"].includes(raidShapeOf(w.kind)))
    .map((w) => (x, y) => raidShapeHits(w, x, y, CLEAR));

/**
 * Would a move of `carried` px toward (`dx`, `dy`) meet one of `dangers`?
 * Anywhere on its way, since an attack can land while it passes; from inside
 * one only its end counts, so it may always leave.
 */
function meetsDanger(
  from: Vec,
  dx: number,
  dy: number,
  carried: number,
  dangers: readonly Danger[],
): boolean {
  const l = Math.hypot(dx, dy);
  if (!carried || !l) return false;
  return dangers.some((danger) => {
    const inside = (far: number) =>
      danger(from.x + (dx / l) * far, from.y + (dy / l) * far);
    if (inside(carried)) return true;
    if (inside(0)) return false;
    for (let far = STEP; far < carried; far += STEP)
      if (inside(far)) return true;
    return false;
  });
}

/**
 * `input` without the press that would carry `bot` into one of `dangers`: a
 * skill of `skills`, or a Dash (standing still, that goes where it aims).
 */
export function keptOutOfDanger(
  bot: Pick<Fighter, "x" | "y">,
  input: Input,
  skills: readonly Ability[],
  dangers: readonly Danger[],
): Input {
  if (!dangers.length) return input;
  const ax = input.aimX - bot.x,
    ay = input.aimY - bot.y,
    skill = skills[input.skill],
    walks = !!(input.dx || input.dy);
  const badSkill =
      !!skill &&
      meetsDanger(bot, ax, ay, carriedBy(skill, Math.hypot(ax, ay)), dangers),
    badDash =
      input.dash &&
      meetsDanger(
        bot,
        walks ? input.dx : ax,
        walks ? input.dy : ay,
        DASHED,
        dangers,
      );
  return {
    ...input,
    skill: badSkill ? -1 : input.skill,
    dash: input.dash && !badDash,
  };
}

/** Farthest a stand-in walks to step out of an attack (px), and how finely it looks. */
const STEP_OUT = { farthest: 520, step: 40, ways: 24 };

/**
 * Where a close-range fighter steps out of `dangers`: the clear place that
 * costs it the least walking now and back into `reach` of its boss after,
 * among those it gets to in time (`walk` px). The raids' brain takes the
 * nearest clear place, as often on the far side, and half the fight went
 * into walking back.
 */
export function stepOutBeside(
  bot: Vec,
  boss: Vec,
  reach: number,
  dangers: readonly Danger[],
  walk: number,
): Vec | undefined {
  const clear = (p: Vec) =>
    p.x > 60 &&
    p.x < RULES.width - 60 &&
    p.y > 60 &&
    p.y < RULES.height - 60 &&
    !dangers.some((danger) => danger(p.x, p.y));
  let best: Vec | undefined,
    least = Infinity;
  for (let far = STEP_OUT.step; far <= STEP_OUT.farthest; far += STEP_OUT.step)
    for (let i = 0; i < STEP_OUT.ways; i++) {
      const turn = (i / STEP_OUT.ways) * Math.PI * 2,
        p = {
          x: bot.x + Math.cos(turn) * far,
          y: bot.y + Math.sin(turn) * far,
        };
      if (!clear(p)) continue;
      const back = Math.max(0, Math.hypot(p.x - boss.x, p.y - boss.y) - reach),
        cost = far + back + (far > walk ? STEP_OUT.farthest * 2 : 0);
      if (cost < least) [best, least] = [p, cost];
    }
  return best;
}

/**
 * A close-range stand-in's walk at a boss whose live attacks are all drawn
 * shapes: out of them on the boss's side, and back into reach as far as the
 * way is clear. Undefined: leave the walk as it was.
 */
export function fightClose(
  bot: Vec,
  boss: Vec,
  reach: number,
  dangers: readonly Danger[],
  walk: number,
): Vec | undefined {
  const inside = dangers.some((danger) => danger(bot.x, bot.y));
  const to = inside
    ? stepOutBeside(bot, boss, reach, dangers, walk)
    : Math.hypot(boss.x - bot.x, boss.y - bot.y) > reach
      ? boss
      : undefined;
  if (!to) return undefined;
  const l = Math.hypot(to.x - bot.x, to.y - bot.y) || 1,
    d = { x: (to.x - bot.x) / l, y: (to.y - bot.y) / l };
  if (
    !inside &&
    dangers.some((danger) => danger(bot.x + d.x * STEP, bot.y + d.y * STEP))
  )
    return { x: 0, y: 0 };
  return d;
}
