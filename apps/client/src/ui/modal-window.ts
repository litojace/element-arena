/**
 * A window over everything, for the time something is open on its own: the
 * screen behind stays as it is and keeps moving, a dim lets the window stand
 * out. Closes by its own × (`[data-modal-close]`), a tap on the dim, Escape
 * and Android's Back (native-app/android-back.ts sends Escape). Focus stays
 * inside, and goes back to what opened it.
 *
 * Its dim carries data-ui-confirm, as a confirmation's does, so the screen
 * under it (hub-panel.ts) leaves Escape and outside taps to it.
 */
import { enter, fadeIn, leave } from "./motion";

export interface ModalWindowOptions {
  /** The dim with the window in it: `.ui-scrim > .ui-modal`. */
  markup: string;
  /** A tap inside, once the × has had its say. */
  onTap(data: DOMStringMap): void;
  /** May a tap on the dim close it now? (Not while a purchase is under way.) */
  mayDismiss?(): boolean;
  onClose?(): void;
}
export interface ModalWindow {
  readonly window: HTMLElement;
  close(): void;
}

/** Where the focus goes back: what had it, or, if the page drew that again
 *  meanwhile (the top bar does on every purchase), the new one by its id. */
const focusBack = (from: HTMLElement | null) => {
  const to = from?.isConnected
    ? from
    : from?.id
      ? document.getElementById(from.id)
      : null;
  to?.focus({ preventScroll: true });
};

const STOPS = "button:enabled, a[href], input:enabled";

export function openModalWindow(o: ModalWindowOptions): ModalWindow {
  const returnFocus = document.activeElement as HTMLElement | null;
  const wrap = document.createElement("div");
  wrap.innerHTML = o.markup;
  const scrim = wrap.firstElementChild as HTMLElement;
  const window = scrim.querySelector<HTMLElement>(".ui-modal")!;
  scrim.dataset.uiConfirm = "";
  window.tabIndex = -1;
  let open = true;

  const close = () => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    // It counts as gone at once, and keeps a double tap's second one off the
    // screen under it until it has faded.
    delete scrim.dataset.uiConfirm;
    scrim.dataset.uiLeaving = "";
    void Promise.all([
      leave(scrim, { opacity: 0 }),
      leave(window, {
        opacity: 0,
        transform: "translateY(10px) scale(.97)",
      }),
    ]).then(() => scrim.remove());
    focusBack(returnFocus);
    o.onClose?.();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab") {
      const stops = Array.from(window.querySelectorAll<HTMLElement>(STOPS));
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? (at < 0 ? 0 : at) - 1 : at + 1;
      event.preventDefault();
      stops[(next + stops.length) % stops.length]?.focus();
    }
  };
  scrim.addEventListener("click", (event) => {
    if (!open) return;
    const target = event.target as Element;
    if (target === scrim) {
      if (o.mayDismiss?.() ?? true) close();
      return;
    }
    const button = target.closest<HTMLElement>("button");
    if (!button) return;
    if (button.dataset.modalClose !== undefined) close();
    else o.onTap(button.dataset);
  });
  document.addEventListener("keydown", onKey, true);
  document.body.append(scrim);
  fadeIn([scrim]);
  enter(window, { opacity: 0, transform: "translateY(14px) scale(.95)" });
  window.focus({ preventScroll: true });
  return { window, close };
}
