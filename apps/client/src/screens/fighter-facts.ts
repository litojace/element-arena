/**
 * Facts worked out from a fighter's rules, with no DOM: the game's screens
 * show them, and the website reads the same ones when its champion data is
 * written (apps/site/tools/champion-data.ts), so the two never disagree.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";

/** Long range when the basic attack reaches across the arena, else close range. */
export function attackRange(id: CharacterId): "long" | "close" {
  return CHARACTERS[id].basic.range >= 400 ? "long" : "close";
}

/** Seconds between basic attacks for a fighter that doesn't set its own. */
const BASIC_INTERVAL = 0.3;

/** The basic attack's damage per second, as the game shows it. */
export function basicDps(id: CharacterId): number {
  const { damage, interval = BASIC_INTERVAL } = CHARACTERS[id].basic;
  return Math.round(damage / interval);
}
