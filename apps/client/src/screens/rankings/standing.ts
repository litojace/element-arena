import {
  MASTERY_TIERS,
  masteryTier,
} from "../../../../../packages/shared/src/accounts";
import type { Rankings } from "../../../../../packages/shared/src/rankings/api";
import {
  LADDERS,
  standingOn,
  type LadderId,
} from "../../../../../packages/shared/src/rankings/ladders";
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { portraitAvatar } from "../../portraits";
import { t } from "../../i18n";
import { tierName } from "../roster-view";
import { badge } from "./badges";
import { countText, rankLabel } from "./words";

/** Where the player stands on one ranking, ready for a tile or a head. */
export interface Standing {
  /** Its badge's markup. */
  art: string;
  name: string;
  /** Its color: its rarity's, or the PvP rank's own. */
  color: string;
  /** The count in words. */
  count: string;
  value: number;
  /** What the bar fills to. */
  goal: number;
  next: { left: number; name: string } | null;
}

/** `at` names the place on the page it is drawn for (the badge's id). */
export function ladderStanding(
  id: LadderId,
  count: number,
  at: string,
): Standing {
  const { now, next } = standingOn(id, count),
    shown = now ?? LADDERS[id][0];
  return {
    art: badge(id, shown.tier, {
      id: `${at}-${id}`,
      state: now ? "done" : "open",
    }),
    name: now ? rankLabel(now) : t("rankings.none"),
    color: `var(--r-${shown.tier})`,
    count: countText(id, count),
    value: next ? count : 1,
    goal: next ? next.at : 1,
    next: next ? { left: next.at - count, name: rankLabel(next) } : null,
  };
}

/** A fighter's face in its mastery's ring. */
export function masteryFace(id: CharacterId, matches: number, at: string) {
  const ring = masteryTier(matches)?.color ?? "var(--ink-3)";
  return `<span class="rnk-face${matches ? "" : " is-open"}" style="--ring:${ring}">${portraitAvatar({ character: id }, `${at}-${id}`, true)}</span>`;
}
export function championStanding(
  id: CharacterId,
  me: Rankings["me"],
  at: string,
): Standing {
  const matches = me.mastery[id] ?? 0,
    tier = masteryTier(matches),
    next = MASTERY_TIERS.find((m) => matches < m.matches);
  return {
    art: masteryFace(id, matches, at),
    name: `${CHARACTERS[id].name} · ${tier ? tierName(tier.name) : t("rankings.none")}`,
    color: tier?.color ?? "var(--paper)",
    // Mastery counts matches; the wins are the cards' and the board's.
    count: countText("matches", matches),
    value: next ? matches : 1,
    goal: next ? next.matches : 1,
    next: next
      ? { left: next.matches - matches, name: tierName(next.name) }
      : null,
  };
}
/** Every fighter, the most played first. */
export const byMastery = (me: Rankings["me"]): CharacterId[] =>
  [...FIGHTER_IDS].sort((a, b) => (me.mastery[b] ?? 0) - (me.mastery[a] ?? 0));
