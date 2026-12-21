/**
 * Android's Back, the button or the swipe in from the screen's side, in the
 * Android app (docs/android-app.md, "Back").
 *
 * Back does what Escape does on a keyboard, which every screen already
 * answers: the top confirmation, sheet, panel or dialog closes; in a match,
 * the game menu opens, and its red Leave asks before leaving. Back never
 * closes the app: in landscape the back gesture is a swipe from the side of
 * the screen, where a thumb rests mid-fight, so one stray swipe must not end
 * a match. Players leave the app with Home, as from any game.
 */

export interface BackDeps {
  /**
   * Sends Escape where a key press would go. True when a screen took it
   * (called preventDefault).
   */
  escape(): boolean;
  /** Closes the top open <dialog>, as a real Escape would. */
  closeTopDialog(): void;
}

/** One Back: the screens' Escape first, then the top native dialog. */
export function answerBack(deps: BackDeps) {
  if (deps.escape()) return;
  // A <dialog> closes itself only on a real Escape key, never on one sent
  // from script: close it the same way here.
  deps.closeTopDialog();
}

/** Back as the page sees it. */
export function pageBackDeps(doc: Document): BackDeps {
  return {
    escape() {
      const target = (doc.activeElement as HTMLElement | null) ?? doc.body;
      const event = new KeyboardEvent("keydown", {
        key: "Escape",
        code: "Escape",
        bubbles: true,
        cancelable: true,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    },
    closeTopDialog() {
      const open = doc.querySelectorAll<HTMLDialogElement>("dialog[open]");
      const top = open[open.length - 1] as
        (HTMLDialogElement & { requestClose?: () => void }) | undefined;
      if (!top) return;
      // requestClose fires "cancel" first, as Escape does (Chromium 134+).
      if (top.requestClose) top.requestClose();
      else top.close();
    },
  };
}

/**
 * Take Back over from Capacitor (whose default goes back in the web view's
 * history). Android app only.
 */
export async function listenForAndroidBack() {
  const { App } = await import("@capacitor/app");
  await App.addListener("backButton", () => answerBack(pageBackDeps(document)));
}
