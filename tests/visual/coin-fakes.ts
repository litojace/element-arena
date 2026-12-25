import type { Page } from "@playwright/test";
import {
  COIN_PACKS,
  type CoinCredit,
} from "../../packages/shared/src/coin-packs";
import { fakeStore } from "./founder-fakes";

// Stand-ins for selling coin packs (docs/coin-packs.md): the phone's store
// with a price for each pack, and what the server answers (harness/fake-api.ts,
// window.__coinPacks and window.__coinReply).

/** The approved US prices, in the store's own words; any country's will do. */
export const US_PRICES = ["$1.99", "$4.99", "$9.99", "$19.99", "$49.99"];

export interface CoinSale {
  /** By pack, smallest first; null: the store has no price for it. */
  prices?: (string | null)[];
  guest?: boolean;
  /** What a receipt gets; by default its pack, credited. */
  reply?: { status: number; body: Partial<CoinCredit> | { error: string } };
}
/** Sells the packs beside the Founder pack (`founder`: its price, or null). */
export async function sellCoins(
  page: Page,
  o: CoinSale = {},
  founder: string | null = "$9.99",
) {
  await fakeStore(page, founder);
  await page.addInitScript(
    ({ packs, prices, guest, reply }) => {
      const w = window as any;
      const founderPrices = w.__storeFake.prices;
      const byId = Object.fromEntries(
        packs.map((p, i) => [p.productId, prices[i]]),
      );
      w.__storeFake.prices = async (ids: string[]) =>
        ids.some((id) => id in byId)
          ? Object.fromEntries(
              ids.filter((id) => byId[id]).map((id) => [id, byId[id]]),
            )
          : founderPrices(ids);
      w.__coinPacks = {
        enabled: true,
        canBuy: !guest,
        accountToken: guest ? null : "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
        packs,
      };
      w.__coinReply = reply;
      const buy = w.__storeFake.buy;
      w.__storeFake.buy = async (id: string, token: string) => {
        const pack = packs.find((p) => p.productId === id);
        if (pack && !reply)
          w.__coinReply = {
            status: 200,
            body: {
              outcome: "credited",
              coins: pack.coins,
              first: true,
              balance: 0,
            },
          };
        return buy(id, token);
      };
    },
    {
      packs: [...COIN_PACKS],
      prices: o.prices ?? US_PRICES,
      guest: !!o.guest,
      reply: o.reply,
    },
  );
}
