import type { ShopPreviewHandle } from "../../shop-preview";
import { enter, fadeIn, leave } from "../../ui/motion";
import { frameStage } from "../fit-stage";
import { boughtMarkup, type BoughtMoment } from "./bought-view";

export interface BoughtHooks {
  /** The room's live fighter, borrowed while the popup is open. */
  preview(): ShopPreviewHandle | undefined;
  /** Give the live fighter back to the room's stage. */
  giveBack(): void;
}

export function openBought(
  m: BoughtMoment,
  hooks: BoughtHooks,
  layout: "card" | "stage",
) {
  const wrap = document.createElement("div");
  wrap.innerHTML = boughtMarkup(m, layout);
  const scrim = wrap.firstElementChild as HTMLElement;
  const modal = scrim.querySelector<HTMLElement>(".bought-modal")!;
  const stage = scrim.querySelector<HTMLElement>(".shop-live-stage")!;
  document.body.append(scrim);
  const size = new ResizeObserver(() => frameStage(stage));
  size.observe(stage);
  frameStage(stage);
  hooks.preview()?.update(modal, "shop", true);
  fadeIn([scrim]);
  enter(modal, { opacity: 0, transform: "translateY(14px) scale(.95)" });
  scrim.querySelector<HTMLElement>("[data-bought-wear]")?.focus();
  const close = () => {
    size.disconnect();
    hooks.giveBack();
    void leave(scrim, { opacity: 0 }).then(() => scrim.remove());
  };
  scrim.addEventListener("click", (event) => {
    const t = event.target as Element;
    if (t === scrim || t.closest("[data-bought-later]")) close();
  });
}
