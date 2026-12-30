import { t } from "../../i18n";
import { focusSheet } from "../../ui/hub-panel";
import { enter, fadeIn, leave } from "../../ui/motion";
import { boughtMarkup, type BoughtMoment } from "./bought-view";

/** Wearing several pieces stopped after `worn` of them. */
export class WearStopped extends Error {
  constructor(
    readonly worn: number,
    cause: unknown,
  ) {
    super(`stopped with ${worn} on`, { cause });
    this.name = "WearStopped";
  }
}

/**
 * "It's yours!" (owner, 29 Dec 2026): what a purchase that went through
 * shows, with the item itself and a button that puts it on. One popup for
 * everything bought with coins or Void Shards; what it shows is data
 * (bought-view.ts BoughtMoment, built in shop-moments.ts).
 *
 * It never buys. Nothing is worn until the gold button is pressed; closing it
 * any other way (Later, ×, a tap outside, Escape) leaves things as they are,
 * at once. Its scrim carries data-ui-confirm, as a confirmation's does, so the
 * screen under it leaves Escape and outside taps to it.
 */
export interface BoughtActions {
  /** Puts it on; rejects if that failed, with WearStopped where some of it is
   *  on (it can be pressed again). */
  wear(): Promise<void>;
  /** Wearing it failed after the popup was closed: say so on the screen. */
  missed(message: string): void;
  /** The drawing is on the page: bring it to life. Returns what ends that. */
  play?(modal: HTMLElement): () => void;
}
export interface BoughtHandle {
  /** The dialog, while it is open. */
  readonly modal: HTMLElement;
  close(): void;
}

/**
 * Presses in its first moments are ignored: the confirm's gold button stood
 * where these stand, and a second tap on it must not wear or dismiss what the
 * player hasn't seen yet. Counted from the popup's first frame.
 */
export const PRESS_GUARD_MS = 350;

export function openBought(
  moment: BoughtMoment,
  actions: BoughtActions,
): BoughtHandle {
  const returnFocus = document.activeElement as HTMLElement | null;
  const wrap = document.createElement("div");
  wrap.innerHTML = boughtMarkup(moment);
  const scrim = wrap.firstElementChild as HTMLElement;
  const modal = scrim.querySelector<HTMLElement>(".bought-modal")!;
  const gold = scrim.querySelector<HTMLButtonElement>("[data-bought-wear]");
  let open = true,
    wearing = false;

  const close = () => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    scrim.removeAttribute("data-ui-confirm");
    scrim.dataset.uiLeaving = "";
    // It takes taps until it is gone, as a confirmation does (askConfirm): a
    // double tap's second one must not open what is behind it.
    stop?.();
    void Promise.all([
      leave(scrim, { opacity: 0 }),
      leave(modal, { opacity: 0, transform: "translateY(10px) scale(.97)" }),
    ]).then(() => scrim.remove());
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  };
  const fail = (error: unknown) => {
    // The raw reason is for us; the player reads what it means for them.
    console.warn(`bought popup: couldn't wear "${moment.name}"`, error);
    const said = moment.failed(error instanceof WearStopped ? error.worn : 0);
    if (!open) {
      // Closed while it was still dressing: the screen under it says so.
      actions.missed(said);
      return;
    }
    const line = scrim.querySelector<HTMLElement>(".bought-failed")!;
    line.textContent = said;
    // In the note's place, so a set's pictures keep their room.
    scrim.querySelector<HTMLElement>(".bought-note")!.hidden = true;
    line.hidden = false;
    gold!.querySelector("span")!.textContent = t("fighters.tryAgain");
  };
  const wear = async () => {
    if (wearing || !gold) return;
    wearing = true;
    gold.setAttribute("aria-busy", "true");
    try {
      await actions.wear();
      close();
    } catch (error) {
      fail(error);
    } finally {
      wearing = false;
      gold.removeAttribute("aria-busy");
    }
  };
  const held = () => scrim.hasAttribute("data-held");
  const onKey = (event: KeyboardEvent) => {
    const { key } = event;
    if (key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (!held()) close();
    } else if (key === "Tab") {
      const stops = Array.from(scrim.querySelectorAll("button"));
      const i = stops.indexOf(document.activeElement as HTMLButtonElement);
      event.preventDefault();
      stops[
        (i + (event.shiftKey ? -1 : 1) + stops.length) % stops.length
      ]?.focus();
    } else if (event.repeat && (key === "Enter" || key === " "))
      // Still held down from the confirm's own button.
      event.preventDefault();
  };
  scrim.addEventListener("click", (event) => {
    if (!open || held()) return;
    const target = event.target as Element;
    if (target === scrim || target.closest("[data-bought-later]")) close();
    else if (target.closest("[data-bought-wear]")) void wear();
  });
  document.addEventListener("keydown", onKey, true);
  scrim.dataset.held = "";
  document.body.append(scrim);
  requestAnimationFrame(() =>
    setTimeout(() => scrim.removeAttribute("data-held"), PRESS_GUARD_MS),
  );
  const stop = actions.play?.(modal);
  fadeIn([scrim]);
  enter(modal, { opacity: 0, transform: "translateY(14px) scale(.95)" });
  focusSheet(modal, gold ?? scrim.querySelector("[data-bought-later]"));
  return { modal, close };
}
