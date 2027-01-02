/**
 * The rank chip (rank road, docs/rank-road.md): your rank's badge and name on
 * PLAY's Quick Match, always there once you have one; while you are placing,
 * how many of the five are played. A shield in hand shows beside it. It only
 * says: the rail's Ranks button opens the road.
 *
 * Rules and markup only; play-modes.ts places it, lobby/menu.ts gives it the
 * rating (from /api/progress, then from each match's report).
 */
import {
  PLACEMENT_MATCHES,
  RANK_TIERS,
  rankColor,
  rankNamed,
  type Rating,
} from "../../../packages/shared/src/accounts";
import { esc } from "./ui/components";
import { t } from "./i18n";
import { rankBadge } from "./art/rank-badge";

export interface RankChip {
  /** "Spark II", "Placing 2/5" or "Unranked". */
  text: string;
  /** The rank its badge shows; unset while there is no rank yet. */
  rank?: string;
  /** The tier's colour; unset while there is no rank yet. */
  color?: string;
  /** A shield is in hand: the next loss out of the tier is held. */
  shield: boolean;
  /** For a screen reader. */
  label: string;
}
/**
 * What the chip shows. Nothing while the rating loads, and nothing for a
 * player who has never met another player while Ranks is still locked at
 * their level (feature-unlocks.ts): a new player's Lobby stays about the
 * first matches.
 */
export function rankChip(
  r: Rating | undefined,
  ranksLocked: boolean,
): RankChip | null {
  if (!r) return null;
  const left = r.placementLeft ?? 0;
  if (left > 0) {
    if (r.matches <= 0)
      return ranksLocked
        ? null
        : {
            text: t("players.rank.unranked"),
            shield: false,
            label: t("misc.rank.unrankedLabel"),
          };
    const played = Math.max(0, PLACEMENT_MATCHES - left);
    return {
      text: t("misc.rank.placing", { n: played, of: PLACEMENT_MATCHES }),
      shield: false,
      label: t("misc.rank.placingLabel", { n: played, of: PLACEMENT_MATCHES }),
    };
  }
  return {
    text: r.rank,
    rank: r.rank,
    color: rankColor(r.rank),
    shield: !!r.shield,
    label: t(r.shield ? "misc.rank.labelShield" : "misc.rank.label", {
      rank: r.rank,
    }),
  };
}
const SHIELD = `<svg class="rank-chip-shield" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 5.6v6.1c0 5-3.4 8.4-8 9.8-4.6-1.4-8-4.8-8-9.8V5.6Z" fill="currentColor"/></svg>`;
/** The chip's inside: the rank's badge, the rank, and a shield in hand. */
export const rankChipMarkup = (chip: RankChip) =>
  `${rankBadge(chip.rank)}<span>${esc(chip.text)}</span>${chip.shield ? SHIELD : ""}`;
/** A key that changes when the chip must be drawn again. */
export const rankChipKey = (chip: RankChip | null) =>
  chip ? `${chip.text}|${chip.color ?? ""}|${chip.shield ? 1 : 0}` : "";

/**
 * What a match's rating change is worth saying, once: a new tier (its title,
 * its coins and a shield are yours), a step up, or the shield that held a
 * loss. Nothing for an ordinary win or loss: the result's Rank tile has it.
 */
export function rankNews(r: Rating) {
  const now = rankNamed(r.rank);
  if (!now) return "";
  const tier = RANK_TIERS[now.tier];
  if (r.shielded) return t("misc.rank.shieldHeld", { tier: tier.name });
  const was = r.previousRank ? rankNamed(r.previousRank) : undefined;
  // The match that ends placement gives a rank for the first time.
  if (!was)
    return r.previousRank === "Unranked"
      ? t("misc.rank.placed", { rank: r.rank, tier: tier.name })
      : "";
  if (now.tier > was.tier)
    return tier.coins
      ? t("misc.rank.newTierCoins", { tier: tier.name, coins: tier.coins })
      : t("misc.rank.newTier", { tier: tier.name });
  if (now.tier === was.tier && now.step > was.step)
    return t("misc.rank.up", { rank: r.rank });
  return "";
}
