/**
 * What a guest can press where something is sold for real money (the Founder
 * pack, the coin packs): a purchase needs an account that can't be lost, so
 * this opens the player card on its email box (accounts.ts, saveAccount) and
 * leads back to the tab it was pressed on.
 */
import { t } from "../i18n";
import type { ShopSection } from "../screens/fitting-room-view";
import { button } from "../ui/components";

/** The Shop's tabs that sell for real money. */
export type StoreSection = Extract<ShopSection, "today" | "coins">;

export const saveAccountButton = (from: StoreSection) =>
  button(t("front.guest.save"), {
    icon: "save",
    kind: "primary",
    attrs: { "data-save-account": from },
  });
