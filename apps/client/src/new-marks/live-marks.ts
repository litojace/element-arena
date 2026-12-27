/**
 * The NEW marks on controls that stay in the page while things come in (the
 * Lobby's player card and den icon, the den sheet's tiles, the chat's
 * stickers). Screens drawn from markup use marks.ts; these set the same two
 * marks on a live element. A mark that goes stays there, unseen, so it fades.
 */
import { t } from "../i18n";

function setMark(host: Element, name: string, on: boolean, still: boolean) {
  let mark = Array.from(host.children).find((c) => c.classList.contains(name));
  if (!mark) {
    if (!on) return;
    mark = document.createElement(name === "way-new" ? "i" : "span");
    if (name === "way-new") {
      mark.className = `lobby-badge is-new ${name}`;
      const words = document.createElement("span");
      words.className = "sr-only";
      words.textContent = t("fighters.new");
      mark.append(words);
    } else {
      mark.className = `ui-tag is-new ${name}`;
      mark.textContent = t("fighters.new");
    }
    mark.classList.toggle("is-still", still);
    host.append(mark);
  }
  mark.classList.toggle("is-gone", !on);
}
/** The quiet mark on the way to something new. `still`: it stood there
 * before its control was drawn again, so it doesn't fade in twice. */
export const showWayMark = (host: Element, on: boolean, still = false) =>
  setMark(host, "way-new", on, still);
/** "New" on the thing's own tile. */
export const showItemMark = (host: Element, on: boolean, still = false) =>
  setMark(host, "item-new", on, still);
/** Is a mark showing on this control? */
export const hasWayMark = (host: Element | null) =>
  !!host?.querySelector(":scope > .way-new:not(.is-gone)");
