/**
 * What a guest can press where something is sold for real money (the Founder
 * pack, the coin packs): a purchase needs an account that can't be lost, so
 * this opens the player card on its email box (accounts.ts, saveAccount) and
 * leads back to where it was pressed.
 */
import { t } from "../i18n";
import { button } from "../ui/components";

export const saveAccountButton = () =>
  button(t("front.guest.save"), {
    icon: "save",
    kind: "primary",
    attrs: { "data-save-account": true },
  });
