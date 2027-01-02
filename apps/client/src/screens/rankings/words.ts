import type {
  LadderId,
  LadderRank,
} from "../../../../../packages/shared/src/rankings/ladders";
import { titleName } from "../../cosmetic-names";
import { t, translated } from "../../i18n";

/** A rank in the player's language: its title's name, or its own. */
export const rankLabel = (r: LadderRank) =>
  r.gives === "title"
    ? titleName(r.name)
    : translated(
        `rankings.rank.${r.item ?? r.name.toLowerCase().replaceAll(" ", "-")}`,
        r.name,
      );

/** A count with what it counts: "Floor 24", "12 kinds", "23 wins". */
export function countText(of: LadderId | "wins" | "matches", n: number) {
  if (of === "spire") return t("rankings.unit.spire", { n });
  return t(`rankings.unit.${of}.${n === 1 ? "one" : "other"}`, { n });
}

/** The step to the next rank, or that there is none. */
export const nextText = (next: { left: number; name: string } | null) =>
  next
    ? t("rankings.next", { n: next.left, rank: next.name })
    : t("rankings.top");
