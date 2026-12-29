/**
 * The fishing guide as a popup, the first time a player fishes: over the
 * pond before the first cast, so no bite runs under it. It leaves the red
 * Leave uncovered and in use, closes at any card (its ×, Escape, Android's
 * Back) and never comes back by itself; the Fish book keeps the guide.
 */
import type { PlazaProgress } from "../../../../../packages/shared/src/plaza";
import { hubIcon } from "../../hub-art/icons";
import { t } from "../../i18n";
import { iconButton } from "../../ui/components";
import { firstFishing, rememberFishingGuide } from "./first-time";
import { createGuideView, type GuideView } from "./guide-view";

export interface GuidePopupDeps {
  /** Its place in the fishing HUD (plaza-markup.ts, #pz-fishguide). */
  root: HTMLElement;
  progress(): PlazaProgress | null;
  /** Put away: fishing takes the keys back. */
  closed(): void;
}

export function createGuidePopup(deps: GuidePopupDeps) {
  const { root } = deps,
    hud = root.parentElement!;
  /** Built the first time it opens: most visits never show it. */
  let view: GuideView | null = null;

  function build() {
    root.innerHTML = `<section class="pz-guide-panel"><header><h2>${hubIcon("fish")}<span>${t("plaza.fish.guide.name")}</span></h2>${iconButton("cancel", t("plaza.fish.guide.close"), { class: "x", "data-guide-close": true })}</header><div class="pz-guide"></div></section>`;
    root.querySelector("[data-guide-close]")!.addEventListener("click", close);
    return createGuideView(root.querySelector<HTMLElement>(".pz-guide")!, {
      start: { label: t("plaza.fish.guide.start"), press: close },
    });
  }
  function open() {
    rememberFishingGuide();
    view ??= build();
    root.hidden = false;
    hud.dataset.guide = "open";
    view.open();
    root.querySelector<HTMLElement>('[data-guide="next"]')!.focus({
      preventScroll: true,
    });
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true;
    delete hud.dataset.guide;
    view?.close();
    deps.closed();
  }
  return {
    get open() {
      return !root.hidden;
    },
    /** Fishing starts: open it if this is the player's first time. */
    enterFishing() {
      if (firstFishing(deps.progress())) open();
    },
    close,
    /** A key while it is open. It answers every key, so none casts a line
     * or walks away under it. A held key turns one card only. */
    key(e: KeyboardEvent) {
      const onButton = (e.target as Element | null)?.closest?.("button, a");
      const k = e.key.toLowerCase();
      if (k === "tab") return;
      if ((k === "enter" || k === " ") && onButton && !e.repeat) return;
      e.preventDefault();
      if (e.repeat) return;
      if (k === "escape") close();
      else if (k === "arrowright") view?.turn(1);
      else if (k === "arrowleft") view?.turn(-1);
      else if (k === "enter" || k === " " || k === "e") view?.forward();
    },
  };
}
