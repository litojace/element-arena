import type { Fighter } from "../../../../packages/shared/src/index";
import { state } from "../app/app-state";
import { teamOf } from "../room/teams";
import { fullHealth } from "./full-health";

/*
 * Who a skill aims at with no cursor (docs/code-health-plan.md, step D1):
 * the nearest enemy you can see, and the teammate most in need of
 * healing. Moved out of main.ts as it was.
 */

/** Living, visible enemies nearest first (aim assist, off-screen arrow). */
export function nearestEnemy(from: { x: number; y: number }, myself: Fighter) {
  return visibleEnemies(from, myself)[0];
}
export function visibleEnemies(
  from: { x: number; y: number },
  myself: Fighter,
) {
  const team = teamOf(myself);
  return (state?.players ?? [])
    .filter(
      (p) =>
        p.id !== myself.id &&
        teamOf(p) !== team &&
        p.hp > 0 &&
        !p.out &&
        !p.statuses.some((s) => s.kind === "stealth"),
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - from.x, a.y - from.y) -
        Math.hypot(b.x - from.x, b.y - from.y),
    );
}
/**
 * Warm Spring and Sunlink with no cursor (a tap on a phone, a controller):
 * the teammate most in need of healing within `reach`, or the caster when
 * nobody nearer needs it more (a teammate first at the same health: the
 * caster's own share is half). Mirrors the bots' pick (apps/server/src/bot.ts).
 */
export function allyToHeal(me: Fighter, reach: number): Fighter {
  const s = state;
  if (!s) return me;
  const team = teamOf(me);
  const share = (p: Fighter) => p.hp / Math.max(1, fullHealth(s, p));
  let best = me,
    need = share(me) + 0.15;
  for (const p of s.players) {
    if (
      p.id === me.id ||
      teamOf(p) !== team ||
      p.hp <= 0 ||
      p.out ||
      p.raidBoss ||
      Math.hypot(p.x - me.x, p.y - me.y) > reach
    )
      continue;
    const n = share(p);
    if (n < need) {
      need = n;
      best = p;
    }
  }
  return best;
}
