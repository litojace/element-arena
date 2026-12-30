/**
 * The number a rite changes, before and after ("8s → 6.5s"), read from the
 * rite and the skill it changes, never from its text. What a pick card shows
 * big; undefined when a rite changes no number a player can read (a new kind
 * of move), which its words say instead.
 */
import type { Ability, Rite } from "../../../packages/shared/src/index";
import { riteAbility, riteEffect, type RiteEffect } from "./rite-icons";

type RiteKey = keyof NonNullable<Rite["mul"]>;

/** The numbers behind each kind of change, the one to show first. */
const KEYS: Partial<Record<RiteEffect, readonly RiteKey[]>> = {
  damage: ["damage"],
  cooldown: ["cooldown"],
  area: ["radius", "explosion"],
  reach: ["range", "speed"],
  duration: ["duration", "statusDuration"],
  count: ["count", "tickInterval"],
  cast: ["cast"],
  heal: ["heal", "drain"],
  knockback: ["knockback"],
  combo: ["bonusVsStatus"],
};
const SECONDS: readonly RiteKey[] = [
  "cooldown",
  "duration",
  "statusDuration",
  "cast",
  "tickInterval",
];

export interface RiteChange {
  /** The value today, when the skill has one worth comparing. */
  from?: string;
  to: string;
  /** Whether the figure says all the rite does. */
  whole: boolean;
}

export function riteChange(
  rite: Rite,
  format: (value: number) => string,
): RiteChange | undefined {
  const changes = { ...rite.mul, ...rite.set } as Record<string, unknown>;
  const key = KEYS[riteEffect(rite)]?.find((k) => k in changes);
  if (!key) return undefined;
  // A buff's length is one number to a player, written twice in the data.
  const told = key === "duration" ? [key, "statusDuration"] : [key];
  const whole = Object.keys(changes).every((k) => told.includes(k));
  const times = rite.mul?.[key];
  if (times !== undefined) {
    const percent = Math.round((times - 1) * 100);
    return { to: `${percent > 0 ? "+" : "−"}${Math.abs(percent)}%`, whole };
  }
  const unit = SECONDS.includes(key) ? "s" : "";
  const base = riteAbility(rite)?.[key as keyof Ability];
  const to = rite.set?.[key as keyof NonNullable<Rite["set"]>];
  if (typeof to !== "number") return undefined;
  return {
    from: typeof base === "number" ? format(base) + unit : undefined,
    to: format(to) + unit,
    whole,
  };
}
