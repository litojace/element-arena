/**
 * What of a boss's attack still runs after its warning has ended: the Storm
 * Twins down their lanes, Cragmuff's charge, Lumiwick's dive.
 * A stand-in read only the warnings (spire-stand-in.ts), so it waited at a
 * lane's edge and stepped back in just as the boss came down it, which a
 * person sees coming (29 Dec 2026: about half of all it lost to the Twins).
 */
import {
  RULES,
  type Input,
  type Vec,
} from "../../../packages/shared/src/index.js";
import {
  EMBERWING,
  GRUMBLECRAG,
  type RaidState,
} from "../../../packages/shared/src/raid.js";
import {
  STORM_TWINS,
  stormSegmentDistance,
} from "../../../packages/shared/src/raid-storm-twins.js";
import { stepOutBeside, type Danger } from "./spire-stand-in.js";

/** One attack on the move, and where it will still hit. */
export interface Runner {
  /** The room's own record of it: the same object for as long as it runs. */
  source: object;
  danger: Danger;
}

/** Room kept past what would hit (px). */
const ROOM = 12;
/** How far ahead a walk is looked at (px), and how far one may lead out. */
const AHEAD = 40,
  WAY_OUT = 240;

/** Within `reach` of the way from `from` to `to`. */
const along =
  (from: Vec, to: Vec, reach: number): Danger =>
  (x, y) =>
    stormSegmentDistance({ x, y }, from, to) < reach + ROOM;

/** Everything that still runs: `charging` is the boss's own run, from where it is now. */
export function runnersOf(
  raid: Pick<RaidState, "stormRushes" | "emberDive">,
  charging: { tx: number; ty: number } | undefined,
  bodies: readonly (Vec & { id: string; raidBoss?: boolean })[],
): Runner[] {
  const out: Runner[] = [];
  for (const rush of raid.stormRushes ?? []) {
    const twin = bodies.find((p) => p.id === rush.id);
    if (twin)
      out.push({
        source: rush,
        danger: along(
          twin,
          { x: rush.tx, y: rush.ty },
          STORM_TWINS.rush.width + RULES.radius,
        ),
      });
  }
  const boss = bodies.find((p) => p.raidBoss);
  if (charging && boss)
    out.push({
      source: charging,
      danger: along(
        boss,
        { x: charging.tx, y: charging.ty },
        raid.emberDive
          ? EMBERWING.dive.width + RULES.radius
          : GRUMBLECRAG.charge.reach,
      ),
    });
  return out;
}

/** Which runners each stand-in has taken in: one roll for each, kept while it runs. */
export class RunnersSeen {
  private seen = new WeakMap<object, Map<string, boolean>>();
  /** `roll` is asked once for each runner and stand-in. */
  by(id: string, runners: readonly Runner[], roll: () => boolean): Danger[] {
    return runners
      .filter(({ source }) => {
        const who = this.seen.get(source) ?? new Map<string, boolean>();
        this.seen.set(source, who);
        if (!who.has(id)) who.set(id, roll());
        return who.get(id);
      })
      .map((r) => r.danger);
  }
}

/**
 * `input` with a walk that answers `running`: out of its way, clear of every
 * other of `dangers`; from outside, never into it.
 */
export function keptOffRunners(
  bot: Vec,
  boss: Vec,
  reach: number,
  input: Input,
  running: readonly Danger[],
  dangers: readonly Danger[],
): Input {
  if (!running.length) return input;
  const met = (x: number, y: number) => running.some((d) => d(x, y));
  if (met(bot.x, bot.y)) {
    const out = stepOutBeside(bot, boss, reach, dangers, WAY_OUT);
    if (!out) return input;
    const l = Math.hypot(out.x - bot.x, out.y - bot.y) || 1;
    return { ...input, dx: (out.x - bot.x) / l, dy: (out.y - bot.y) / l };
  }
  const l = Math.hypot(input.dx, input.dy);
  return l &&
    met(bot.x + (input.dx / l) * AHEAD, bot.y + (input.dy / l) * AHEAD)
    ? { ...input, dx: 0, dy: 0 }
    : input;
}
