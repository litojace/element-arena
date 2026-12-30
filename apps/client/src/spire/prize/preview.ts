/** The Spire's next prize, large: what it is and how it is won. */
import type { CharacterId } from "@arena/shared";
import { t } from "../../i18n";
import {
  itemFacts,
  openItemPreview,
  type ItemPreview,
} from "../../item-preview";
import { SPIRE_COLOR } from "../../spire-art";
import { prizePicture, type NextPrize } from "./next";

function nextPrizePreview(p: NextPrize, champion: CharacterId): ItemPreview {
  const { kind, rarity, description } = itemFacts(p.id);
  return {
    // A frame goes round you, as in the row; the rest is worn by a fighter.
    art:
      p.slot === "frame"
        ? {
            html: `<span class="ip-worn-frame">${prizePicture(p, "sp-large")}</span>`,
          }
        : { cosmetic: p.id, champion },
    kicker: t("spire.prize.source", { floor: p.floor }),
    name: p.name,
    kind,
    rarity,
    facts: [
      ...(description
        ? [
            {
              label: t("spire.prize.what"),
              text: t("spire.prize.whatText", { text: description }),
            },
          ]
        : []),
    ],
    progress: {
      value: p.highest,
      max: p.floor,
      label: t("spire.prize.yourFloor"),
    },
    accent: SPIRE_COLOR,
  };
}
export const openNextPrize = (p: NextPrize, champion: CharacterId) =>
  openItemPreview(nextPrizePreview(p, champion));
