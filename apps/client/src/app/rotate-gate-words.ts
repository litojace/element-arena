import { t, type MessageKey } from "../i18n";

/** The cover's lines, by the element that shows each (index.html). */
const LINES: readonly [selector: string, key: MessageKey][] = [
  ["#rotate-gate h2", "misc.rotate.title"],
  ["#rotate-gate p", "misc.rotate.note"],
  ["#rotate-gate-lock", "misc.rotate.turn"],
];

/**
 * The words of the "turn your device sideways" cover in the player's
 * language. It is in the page's own markup, in English, so that it shows
 * before any script runs; boot.ts words it as soon as the language is
 * known, before the game's scripts load.
 */
export function wordRotateGate() {
  for (const [selector, key] of LINES) {
    const el = document.querySelector(selector);
    if (el) el.textContent = t(key);
  }
}
