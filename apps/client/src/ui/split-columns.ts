/**
 * A split panel's two columns (`.ui-split-stage`, `.ui-split-main`: the
 * stage, and the head, list and foot beside it) never scroll: they only clip,
 * and their own list scrolls inside. Players can't scroll them, but with
 * `overflow: hidden` a focus or a script can (`scrollIntoView` scrolls every
 * ancestor that clips): a click scrolling the Shop's deal into view moved the
 * whole main column up 108 px, Close and the head with it (14 Dec,
 * tests/visual/split-panel-clip.spec.ts). `overflow: clip` can't be scrolled,
 * but under it Chromium never loads the lazy skin pictures in the list
 * (skin-thumbnails.spec), so a column that scrolls is put straight back.
 */
const COLUMN = ".ui-split-stage, .ui-split-main";

/** Put a split column that something scrolled back at its top. */
export function unscrollColumn(target: EventTarget | null) {
  if (!(target instanceof Element) || !target.matches(COLUMN)) return;
  if (target.scrollTop || target.scrollLeft) target.scrollTo(0, 0);
}

/** Watch every split column, now and to come (scroll events don't bubble). */
export function pinSplitColumns() {
  if (typeof document === "undefined") return;
  document.addEventListener("scroll", (e) => unscrollColumn(e.target), {
    capture: true,
    passive: true,
  });
}
