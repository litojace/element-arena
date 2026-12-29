/**
 * What hurts a raid or Spire party, hit by hit, for the balance tools. Each
 * hit is named after the ability (a boss's hits never are), else the attack the room says it is
 * resolving (`hitBy`), else the code that dealt it.
 */
import { fullHealthOf, type Fighter } from "../../packages/shared/src/index.ts";
import { isRaider } from "../../packages/shared/src/raid.ts";
import type { RaidArena } from "../../apps/server/src/raid.ts";

export interface Hurt {
  /** Seconds of the floor's fight. */
  at: number;
  what: string;
  /** Health lost, as a share of a full bar. */
  lost: number;
  fell: boolean;
  /** Seconds between the warning and the hit; none for what has no warning. */
  warned?: number;
  /** How many other warnings were out at that moment. */
  others: number;
}

/** The first caller that isn't a `damage` of its own: "file:line name". */
function dealtBy(stack = "") {
  for (const line of stack.split("\n").slice(2)) {
    const m = line.match(/at (?:(\S+) \()?.*\/([\w-]+)\.ts:(\d+)/);
    if (!m || /damage$/.test(m[1] ?? "") || m[2] === "hurt-log") continue;
    return `${m[2]}:${m[3]} ${(m[1] ?? "").split(".").at(-1)}`.trim();
  }
  return "unknown";
}

/**
 * Log every hit `a`'s heroes take from now on. Call `look` after every tick:
 * a warning is gone from the room by the time its hit lands.
 */
export function logHurts(a: RaidArena) {
  const hurts: Hurt[] = [];
  const deal = a.damage.bind(a);
  const warning = new Map<string, { seconds: number; at: number }>();
  let inside = false;
  a.damage = (target: Fighter, amount, owner, ability) => {
    if (inside || !isRaider(target))
      return deal(target, amount, owner, ability);
    const before = target.hp,
      dealt = dealtBy(new Error().stack),
      // A boss borrows a champion's ability to hit with (Inkpurr's four use
      // Wraith Hunt): that names none of its attacks.
      borrowed = !!a.players.find((p) => p.id === owner)?.raidBoss,
      what =
        (borrowed ? undefined : ability?.id) ??
        (a as unknown as { hitBy?: string }).hitBy ??
        dealt,
      told = warning.get(what),
      others = a.raid.warnings.filter((w) => w.kind !== what).length;
    inside = true;
    try {
      deal(target, amount, owner, ability);
    } finally {
      inside = false;
    }
    const lost = before - target.hp;
    if (lost <= 0) return;
    hurts.push({
      at: a.raid.elapsed,
      what,
      lost: lost / fullHealthOf(target, a.mode, a.players.length),
      fell: target.hp <= 0,
      // Only for the blow it announced, not for what it leaves behind.
      ...(told && Math.abs(told.at - a.time) < 0.2
        ? { warned: told.seconds }
        : {}),
      others,
    });
  };
  const look = () => {
    for (const w of a.raid.warnings)
      if (w.startedAt !== undefined)
        warning.set(w.kind, { seconds: w.at - w.startedAt, at: w.at });
  };
  return { hurts, look };
}

/** One attack's share in how a floor was lost. */
export interface Blame {
  hits: number;
  lost: number;
  falls: number;
  /** The shortest warning it came with. */
  warned?: number;
  /** Hits that landed while another warning was out too. */
  crowded: number;
}
/** Who did it, over the last `seconds` before `until`. */
export function blame(hurts: readonly Hurt[], until: number, seconds = 30) {
  const by: Record<string, Blame> = {};
  for (const h of hurts) {
    if (h.at > until || h.at < until - seconds) continue;
    const b = (by[h.what] ??= { hits: 0, lost: 0, falls: 0, crowded: 0 });
    b.hits++;
    b.lost = Math.round((b.lost + h.lost) * 1000) / 1000;
    if (h.fell) b.falls++;
    if (h.others) b.crowded++;
    if (h.warned !== undefined)
      b.warned =
        Math.round(Math.min(b.warned ?? Infinity, h.warned) * 100) / 100;
  }
  return by;
}
