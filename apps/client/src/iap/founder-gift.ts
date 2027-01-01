/**
 * The thank-you for a buyer from before the Founder pack gave 12,000 coins
 * (FOUNDER_TOP_UP; docs/founder-pack.md, "From 6,000 to 12,000 coins"): the
 * coins are in the wallet already, and this says so, once. The game server
 * knows who is owed one and who saw it, so it doesn't come again on another
 * phone. When it may come up: app/founder-gift-wiring.ts.
 */
import type { CharacterId } from "@arena/shared";
import { COIN_PACKS } from "../../../../packages/shared/src/coin-packs";
import {
  FOUNDER_GIFT_API,
  FOUNDER_TOP_UP,
  founderGiftSchema,
} from "../../../../packages/shared/src/founder-pack";
import { t } from "../i18n";
import { showRewardPack } from "../results/reward-pack";
import { coins } from "../shop-ui";
import { packPicture } from "./pack-art";
import type { StoreApi } from "./store-server";

/** What the server said for the account signed in last: asked once each. */
let gift = { account: "", coins: 0 };
function setGift(account: string, amount: number) {
  gift = { account, coins: amount };
}

/** The coins to thank this account for, as far as the server has said. */
export const founderGiftDue = (account: string) =>
  gift.account === account ? gift.coins : 0;

/** Ask the server, once an account. True when there is something to show. */
export async function askFounderGift(account: string, api: StoreApi) {
  if (gift.account === account) return false;
  setGift(account, 0);
  try {
    const answer = founderGiftSchema.parse(await api(FOUNDER_GIFT_API));
    // Signed out, or someone else, meanwhile: not theirs to see.
    if (gift.account === account) setGift(account, answer.coins);
  } catch (error) {
    // A server from before it, or no network: it comes another day.
    console.warn("founder gift: couldn't ask", error);
  }
  return founderGiftDue(account) > 0;
}

/** Show it, and tell the server it was seen. Resolves when closed. */
export function showFounderGift(
  account: string,
  api: StoreApi,
  champion: CharacterId,
) {
  const amount = founderGiftDue(account);
  if (!amount) return Promise.resolve();
  setGift(account, 0);
  api(`${FOUNDER_GIFT_API}/seen`, {}).catch((error: unknown) =>
    // It comes once more, at the next start.
    console.warn("founder gift: couldn't say it was seen", error),
  );
  return showRewardPack({
    heading: t("shop.founder.gift"),
    line: t("shop.founder.giftLine", {
      total: coins(FOUNDER_TOP_UP.granted + amount),
      before: coins(FOUNDER_TOP_UP.granted),
    }),
    items: [
      {
        id: "founder-gift",
        slot: "coins",
        name: t("shop.founder.coins", { coins: coins(amount) }),
        source: "",
        color: "var(--gold)",
        // A real pile of coins, as on the pack nearest to it in the Shop.
        art: `<span class="reveal-coin-pile">${packPicture(COIN_PACKS[1].productId)}</span>`,
      },
    ],
    champion,
  });
}
