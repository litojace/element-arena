/**
 * The moment the Founder pack lands (owner, 16 Dec: after buying it nothing
 * celebrated, "thấy hơi chán"): the reward reveal's cards, all four at once
 * (results/reward-pack.ts), under a thank-you, with Equip all, the way a
 * raid or a level hands over what you won.
 *
 * Shown only for a new grant (founder-purchase.ts: never a restore or a
 * resend the server had already counted). Equip all: founder-wear.ts.
 *
 * Colours (docs/ui-themes.md): the pieces wear the Founder colour, as on
 * the Shop's card (--founder); the coins are gold; Equip all is gold, the
 * main action; Later is the plain secondary.
 */
import type { CharacterId } from "@arena/shared";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { cosmeticName, titleName } from "../cosmetic-names";
import { cosmeticPicture } from "../cosmetic-picture";
import { fighterArt, fighterAvatar, scopeIds } from "../fighter-art";
import { framePortrait } from "../portraits";
import { t } from "../i18n";
import type { RevealItem } from "../reward-reveal";
import { showRewardPack } from "../results/reward-pack";
import { coins } from "../shop-ui";
import { wearFounder, type FounderWearDeps } from "./founder-wear";

export interface FounderCelebrationDeps extends FounderWearDeps {
  /** The fighter the pieces are shown on (the one you have picked). */
  champion(): CharacterId;
}

/**
 * The pieces as you will wear them, as on the Shop's Founder card
 * (founder-card.ts): the frame round your fighter's portrait, and your
 * fighter standing on the aura.
 */
function wornFrame(champion: CharacterId) {
  return `<span class="reveal-worn-frame">${framePortrait(fighterAvatar(champion, "reveal-founder-frame"), FOUNDER_PACK.frameId)}</span>`;
}
function wornAura(champion: CharacterId) {
  const aura = cosmeticPicture(
    FOUNDER_PACK.auraId,
    champion,
    "reveal-founder-aura",
  );
  const fighter = scopeIds(fighterArt(champion), "reveal-founder-fighter");
  return `<span class="reveal-worn-aura">${aura}<span class="reveal-worn-fighter">${fighter}</span></span>`;
}

/** The pack as cards: the coins, then the frame, the aura and the title. */
export function founderRewards(champion: CharacterId): RevealItem[] {
  const founder = "var(--founder)";
  const source = "";
  return [
    {
      id: "founder-coins",
      slot: "coins",
      name: t("shop.founder.coins", { coins: coins(FOUNDER_PACK.coins) }),
      source,
      color: "var(--gold)",
    },
    {
      id: FOUNDER_PACK.frameId,
      slot: "frame",
      name: cosmeticName(FOUNDER_PACK.frameId) ?? FOUNDER_PACK.frameId,
      source,
      color: founder,
      art: wornFrame(champion),
    },
    {
      id: FOUNDER_PACK.auraId,
      slot: "aura",
      name: cosmeticName(FOUNDER_PACK.auraId) ?? FOUNDER_PACK.auraId,
      source,
      color: founder,
      art: wornAura(champion),
    },
    {
      id: `title:${FOUNDER_PACK.title}`,
      slot: "title",
      name: titleName(FOUNDER_PACK.title),
      source,
      color: founder,
      title: FOUNDER_PACK.title,
    },
  ];
}

/** Thank the player and hand the pack over. Resolves when closed. */
export function celebrateFounder(deps: FounderCelebrationDeps) {
  const champion = deps.champion();
  return showRewardPack({
    heading: t("shop.founder.welcome"),
    line: t("shop.founder.thanks"),
    items: founderRewards(champion),
    champion,
    wearAll: () => wearFounder(deps),
  });
}
