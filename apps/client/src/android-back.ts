/**
 * The Back button and back gesture in the Android app (docs/android-app.md).
 * Android sends Back to the game (Capacitor's App "backButton" event, which
 * native.ts listens for) instead of closing the app, and the game answers
 * it the way it answers Escape on a keyboard, so every screen that closes on
 * Escape closes on Back too, with nothing new to keep in step:
 *
 * 1. An open dialog (Settings, a notice) closes, as Escape closes it: its
 *    "cancel" event first, which a dialog may refuse.
 * 2. Otherwise the game gets an Escape key press: a confirmation, a panel,
 *    the PLAY menu or a sheet closes, and in a match Settings opens (with
 *    Leave inside it), so Back never drops a player out of a fight.
 * 3. If nothing took the Escape and the player is on the home screen (or
 *    the title) with nothing open, the app goes to the background, as Back
 *    does at the top of any Android app. It is not closed: the game
 *    reconnects when it comes back (background-exit.ts).
 *
 * Anywhere else, a Back that nothing answers does nothing.
 */

export type BackOutcome = "dialog" | "escape" | "background" | "nothing";

export interface BackOptions {
  doc?: Document;
  /** Home screen or title, no match, nothing open: Back may leave the game. */
  atTop: () => boolean;
  /** Sends the app to the background (Capacitor's App.minimizeApp). */
  minimize: () => void;
}

/** The dialog on top: the last open one in the page. */
function openDialog(doc: Document) {
  const open = doc.querySelectorAll<HTMLDialogElement>("dialog[open]");
  return open.length ? open[open.length - 1] : null;
}

export function answerBack(o: BackOptions): BackOutcome {
  const doc = o.doc ?? document;
  const dialog = openDialog(doc);
  if (dialog) {
    // What Escape does to a modal dialog: "cancel", then close unless
    // the page said no.
    const cancel = new Event("cancel", { cancelable: true });
    if (dialog.dispatchEvent(cancel)) dialog.close();
    return "dialog";
  }
  // Asked before the Escape: a handler may close a panel without
  // preventDefault, and the home screen behind it must not then count as
  // "nothing open" for this same press.
  const atTop = o.atTop();
  const target =
    (doc.activeElement as HTMLElement | null) ??
    doc.body ??
    doc.documentElement;
  const escape = new KeyboardEvent("keydown", {
    key: "Escape",
    code: "Escape",
    bubbles: true,
    cancelable: true,
  });
  // dispatchEvent is false once a handler called preventDefault: taken.
  const taken = !target.dispatchEvent(escape);
  if (taken) return "escape";
  if (atTop) {
    o.minimize();
    return "background";
  }
  return "nothing";
}
