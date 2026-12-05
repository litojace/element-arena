/**
 * A rite's change in a few characters, for the duel Reel's "RITES SO FAR"
 * row beside its icon: "8s › 6.5s" (a time set), "6 › 7" (a damage, a heal
 * or a count set), "+20%" (a number multiplied, or a distance set) or "NEW"
 * (a new effect or move). It reads the number the icon's badge stands for
 * (rite-icons.ts, riteEffect: the same order), from the rite's own data, so
 * it can't drift from what the rite does. The Reel's fonts have no arrow,
 * hence "›".
 */
import { CHARACTERS, type Rite } from "../../packages/shared/src/index.ts";

/** The numbers in the order riteEffect reads them. */
const ORDER = [
  "count",
  "tickInterval",
  "heal",
  "drain",
  "bonusVsStatus",
  "damage",
  "cooldown",
  "radius",
  "explosion",
  "range",
  "speed",
  "duration",
  "statusDuration",
  "cast",
  "knockback",
] as const;
const SECONDS = new Set(["cooldown", "duration", "statusDuration", "cast"]);
const PLAIN = new Set(["damage", "heal", "count"]);
const SHARE = new Set(["drain", "bonusVsStatus"]);

const num = (n: number) => String(+n.toFixed(2));
const percent = (ratio: number) => {
  const p = Math.round((ratio - 1) * 100);
  return `${p > 0 ? "+" : "−"}${Math.abs(p)}%`;
};

export function riteShort(rite: Rite): string {
  if (rite.set?.kind !== undefined || rite.set?.status !== undefined)
    return "NEW";
  const c = CHARACTERS[rite.fighter];
  const ability = [c.basic, ...c.skills].find((a) => a.id === rite.skill) as
    Record<string, unknown> | undefined;
  for (const key of ORDER) {
    const mul = rite.mul?.[key];
    // Shots every so often: a shorter gap is more shots, said as a rate.
    if (mul !== undefined)
      return key === "tickInterval" ? percent(1 / mul) : percent(mul);
    const to = (rite.set as Record<string, number> | undefined)?.[key];
    if (to === undefined) continue;
    const from = ability?.[key];
    const was = typeof from === "number" ? from : undefined;
    if (SECONDS.has(key))
      return was === undefined ? `${num(to)}s` : `${num(was)}s › ${num(to)}s`;
    if (PLAIN.has(key))
      return was === undefined ? num(to) : `${num(was)} › ${num(to)}`;
    if (SHARE.has(key)) {
      const pc = (n: number) => `${Math.round(n * 100)}%`;
      return was === undefined ? pc(to) : `${pc(was)} › ${pc(to)}`;
    }
    // A distance the skill didn't have (an explosion on impact): new.
    return was ? percent(to / was) : "NEW";
  }
  return rite.tier === "major" ? "NEW" : "";
}
