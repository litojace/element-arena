import { serverText } from "../i18n/server-text";
import { curtainCovers } from "../server-connection";
import { storyResultsUp } from "../story/results-up";
import { coinWords, plainCoinWords } from "../ui/coin-words";
import { $ } from "./dom";

/*
 * The toast (docs/code-health-plan.md, step D6), moved out of main.ts as it
 * was.
 */

/**
 * A toast said while the startup curtain still covers the game waits for it
 * to go: the curtain sits over the toast, and the toast's 4.5 s ran out under
 * it on a slow start, so a waiting friend request was never seen (main's
 * full run, 21 Nov 2026). Good news waits the same way for a story stage's
 * results to be left: on a phone it lay over "Stars saved" and the goals
 * (24 Dec 2026). A problem is said at once. Only the latest one waits.
 */
const mustWait = (kind?: ToastKind) =>
  curtainCovers() || (kind === "ok" && storyResultsUp());
let toastTimer = 0;
let toastWaiting: Parameters<typeof toast> | undefined;
let toastWait = 0;
/**
 * How serious a toast is (owner, 27 Nov 2026: colour by how dangerous or
 * important it is). Poster gives each its own edge and mark, a tick or a
 * warning sign, so the colour never carries the meaning alone
 * (themes/poster/severity.css). None: a plain note.
 */
type ToastKind = "ok" | "warn" | "error";
/**
 * Where a toast shows. None: the place its screen gives every toast. "top":
 * under the header, for one that says how the Plaza now looks, which a
 * phone's usual place would say over the player's own fighter
 * (themes/poster/plaza.css; a taller screen keeps its usual place).
 */
export type ToastPlace = "top";
/** A coin amount the line marks shows with the coin (ui/coin-words.ts). */
export function toast(message: string, kind?: ToastKind, place?: ToastPlace) {
  // Often the server's own words (a reply's error): in the player's language.
  message = serverText(message);
  if (mustWait(kind)) {
    toastWaiting = [message, kind, place];
    if (!toastWait)
      toastWait = window.setInterval(() => {
        if (mustWait(toastWaiting?.[1])) return;
        clearInterval(toastWait);
        toastWait = 0;
        if (toastWaiting) toast(...toastWaiting);
      }, 100);
    return;
  }
  if (kind) $("toast").dataset.kind = kind;
  else delete $("toast").dataset.kind;
  if (place) $("toast").dataset.place = place;
  else delete $("toast").dataset.place;
  $("toast").innerHTML = coinWords(message);
  $("toast").classList.add("show");
  // In a desktop fight the toast sits in the footer row: its notes step
  // aside (ui/components.css).
  const footer = document.querySelector(".battle-footer");
  footer?.classList.add("has-toast");
  // A newer toast keeps its whole time (an older one's timer hid it early).
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, 4500);
}
/**
 * Where the toast up now stands once it has slid in (window px), for a
 * picture that has to keep clear of it; null when none is. Its layout box
 * is read, which its slide doesn't move; it is centred on its left edge
 * (ui/components.css). Reads layout: once an event, never every frame.
 */
export function toastBox() {
  const el = $("toast");
  if (!el.classList.contains("show")) return null;
  const left = el.offsetLeft - el.offsetWidth / 2,
    top = el.offsetTop;
  return {
    left,
    top,
    right: left + el.offsetWidth,
    bottom: top + el.offsetHeight,
  };
}
function hideToast() {
  $("toast").classList.remove("show");
  document.querySelector(".battle-footer")?.classList.remove("has-toast");
}
/** A sheet comes up where the toast lies: a plain note makes room for it. One
 *  with a tick or a warning sign stays its time. */
export function clearPlainToast() {
  if (!$("toast").dataset.kind) hideToast();
}
/**
 * Take `message`'s toast down now, before its time (it fades as it does at
 * its time's end: ui/components.css), because what it says has stopped
 * being true. Only that toast: a newer one, with other words, stays.
 */
export function dismissToast(message: string) {
  message = serverText(message);
  if (toastWait && toastWaiting?.[0] === message) {
    clearInterval(toastWait);
    toastWait = 0;
    return;
  }
  const el = $("toast");
  if (
    !el.classList.contains("show") ||
    el.textContent !== plainCoinWords(message)
  )
    return;
  clearTimeout(toastTimer);
  hideToast();
}
