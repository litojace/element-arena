import {
  RANK_STEPS,
  rankNamed,
} from "../../../../packages/shared/src/accounts";
import { esc } from "../ui/components";
import { INK } from "./rarity-materials";
import { RANK_SIGNS } from "./rank-signs";

/**
 * A PvP rank's badge: one picture for a rank wherever it shows (the Lobby,
 * Ranks, a player's card, a result). Its width is its box's: give it a size
 * in CSS (`.rank-badge`, or the span round it).
 *
 * - "name": beside a name, under 24 px: no fine lines and no step.
 * - "sign": larger, without the step (a tier on the rank road).
 * - "full": larger, its step I, II or III on a plate below.
 */
export type RankBadgeSize = "name" | "sign" | "full";

/** The dark edge stays as wide on screen at every size (--name-edge). */
const edge = (d: string) =>
  `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
/** I, II or III as bars on a plate; RANK_STEPS counts up from III. */
function stepPlate(step: number, color: string) {
  const bars = RANK_STEPS[step].length;
  return (
    edge("M11 54h26l-3 9H14Z") +
    Array.from(
      { length: bars },
      (_, i) =>
        `<path d="M${22.8 + (i - (bars - 1) / 2) * 5} 55.5h2.4v6h-2.4Z" fill="${color}"/>`,
    ).join("")
  );
}
/** The badge of a tier by its place on the road, from 0. */
export function tierBadge(tier: number, size: "name" | "sign" = "sign") {
  return drawn(tier, size);
}
/** A rank's badge by its name ("Flare III"); nothing without a rank. */
export function rankBadge(
  rank: string | undefined,
  size: RankBadgeSize = "name",
) {
  const r = rankNamed(rank);
  return r
    ? drawn(r.tier, size, size === "full" ? stepPlate(r.step, r.color) : "")
    : "";
}
/**
 * A player's name that may take two lines, their rank's badge on its first:
 * held to the name's first letter, so a long name never leaves it alone on
 * a line.
 */
export function badgedName(rank: string | undefined, name: string) {
  const badge = rankBadge(rank),
    [first = "", ...rest] = name;
  return badge
    ? `<span class="rank-held">${badge}${esc(first)}</span>${esc(rest.join(""))}`
    : esc(name);
}
/** A rank said in words, its badge before them (no badge without a rank). */
export const rankWords = (rank: string | undefined, text: string) =>
  `<span class="rank-words">${rankBadge(rank)}<span>${esc(text)}</span></span>`;
function drawn(tier: number, size: RankBadgeSize, plate = "") {
  const sign = RANK_SIGNS[tier],
    small = size === "name";
  return `<svg class="rank-badge is-${size}" viewBox="-4 -4 56 ${plate ? 70 : 57}" aria-hidden="true"><g class="rank-badge-edge">${sign
    .outline(small)
    .map(edge)
    .join("")}</g>${sign.draw(small)}${plate}</svg>`;
}
