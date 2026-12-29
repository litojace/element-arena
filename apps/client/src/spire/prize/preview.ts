/** The Spire's next prize, large: what it is and how it is won. */
import type { CharacterId } from "@arena/shared";
import { t } from "../../i18n";
import { itemFacts, type ItemPreview } from "../../item-preview";
import { SPIRE_COLOR } from "../../spire-art";
import type { NextPrize } from "./next";

export function nextPrizePreview(
  p: NextPrize,
  champion: CharacterId,
): ItemPreview {
  const { kind, rarity, description } = itemFacts(p.id);
  return {
    art: { cosmetic: p.id, champion },
    kicker: t("spire.prize.source", { floor: p.floor }),
    name: p.name,
    kind,
    rarity,
    facts: [
      ...(description
        ? [{ label: t("spire.prize.what"), text: description }]
        : []),
    ],
    progress: {
      value: p.floor - p.toGo,
      max: p.floor,
      label: t("spire.prize.yourFloor"),
    },
    accent: SPIRE_COLOR,
  };
}
