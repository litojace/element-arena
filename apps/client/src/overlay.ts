import { t } from "./i18n";
import { watchSheetScroll } from "./sheet-scroll";

const markupByElement = new WeakMap<HTMLElement, string>();
/** Countdown values are filled separately so timer ticks preserve focused cards. */
export const LIVE_SECONDS = '<span class="live-seconds"></span>';
/** Countdown digits update in place so the overlay card is not remounted each second. */
export const LIVE_COUNTDOWN = '<span class="live-countdown"></span>';
export function fillLiveCountdown(root: HTMLElement, seconds: number) {
  // A hair over a whole second is that second (5.000000000001 is 5, not 6).
  const text = String(Math.max(1, Math.ceil(seconds - 1e-6)));
  root.querySelectorAll<HTMLElement>(".live-countdown").forEach((slot) => {
    if (slot.textContent !== text) slot.textContent = text;
  });
}
/** The seconds left as one big number and its unit (the raid's rites). */
export const LIVE_NUMBER =
  '<b class="live-number"></b> <span class="live-unit"></span>';
export function fillLiveNumber(root: HTMLElement, seconds: number) {
  const n = Math.max(0, Math.ceil(seconds));
  const unit = t(n === 1 ? "raid.rites.second" : "raid.rites.seconds");
  root.querySelectorAll<HTMLElement>(".live-number").forEach((slot) => {
    if (slot.textContent !== String(n)) slot.textContent = String(n);
  });
  root.querySelectorAll<HTMLElement>(".live-unit").forEach((slot) => {
    if (slot.textContent !== unit) slot.textContent = unit;
  });
}
export function fillLiveSeconds(root: HTMLElement, seconds: number) {
  const n = Math.max(0, Math.ceil(seconds));
  const text = t(n === 1 ? "battle.seconds.one" : "battle.seconds.other", {
    n,
  });
  root.querySelectorAll<HTMLElement>(".live-seconds").forEach((slot) => {
    if (slot.textContent !== text) slot.textContent = text;
  });
}
/**
 * The overlay card pops in (style.css, `ea-pop`; the raid's rites screen
 * fades in, `rites-in`, screens/raid-rites.css). Writing new markup makes a
 * new card, which would replay the pop on every snapshot that changes the
 * same panel (a rite picked, a player getting ready). When the panel is the
 * same one, the new card's pop carries on from where the old one was, or
 * stays finished.
 */
const ENTRY_ANIMATIONS = ["ea-pop", "rites-in"];
const popOf = (card: Element | null | undefined) =>
  cssAnimationOf(card, ENTRY_ANIMATIONS);
/** The CSS animation of `element` itself with one of these names. */
function cssAnimationOf(element: Element | null | undefined, names: string[]) {
  return element
    ?.getAnimations?.()
    .find(
      (a): a is CSSAnimation =>
        "animationName" in a &&
        names.includes((a as CSSAnimation).animationName),
    );
}
/**
 * A beaten boss's results are still coming in over the court (style.css,
 * raid-victory-reveal). The animation is asked, not a clock: it starts late
 * where drawing is slow. None (Reduce motion, a defeat) is not coming in.
 */
export const comingIn = (overlay: Element | null) =>
  cssAnimationOf(overlay, ["raid-victory-reveal"])?.playState === "running";
/**
 * Every mark a battle puts on #arena-overlay: the whole-screen looks
 * (style.css, match-sheet.css, screens/raid-rites.css), Solo test's cover,
 * and a raid victory's wait for the fallen boss (`raid-victory-reveal`,
 * style.css: the overlay is invisible for its first 2.4 s).
 */
export const OVERLAY_MARKS = [
  "is-reveal",
  "is-countdown",
  "is-break",
  "is-sheet",
  "is-results",
  "is-rites",
  "is-practice-loading",
  "raid-victory-reveal",
] as const;
export type OverlayMark = (typeof OVERLAY_MARKS)[number];
/** On body while the rites show: the HUD and the controls step aside. */
const RITES_OPEN = "raid-rites-open";
/** (Only when it changes: setting a class as it is still writes the attribute.) */
function setClass(element: HTMLElement, name: string, on: boolean) {
  if (element.classList.contains(name) !== on)
    element.classList.toggle(name, on);
}
/**
 * The battle overlay's marks, all of them at once: those named true are
 * on, every other one is off. The one place they are written, before the
 * markup, in the same step (a rule that waits on the markup can apply a
 * frame late in Safari, the arena showing first).
 *
 * PvP, a watcher's overlay and the raid's each used to toggle the marks
 * they knew, so one mode's marks outlived it into the next: a raid won and
 * left from its results kept `raid-victory-reveal`, and every PvP battle
 * after it showed the court for 2.4 s before the Reveal, the countdown and
 * the results (owner, 16 Dec 2026); a raid left during its rites kept the
 * HUD and the controls hidden.
 */
export function setOverlayMarks(
  overlay: HTMLElement,
  marks: Partial<Record<OverlayMark, boolean>>,
) {
  for (const mark of OVERLAY_MARKS) setClass(overlay, mark, !!marks[mark]);
  setClass(document.body, RITES_OPEN, !!marks["is-rites"]);
}
/**
 * The battle overlays that take the whole screen (match-sheet.css), by the
 * mark on #arena-overlay (setOverlayMarks) when it is written: the results
 * (and a raid's or the Spire's briefing), the rites, the break between
 * rounds and the Reveal. One at a time.
 */
const WHOLE_SCREEN = ["sheet", "results", "rites", "break", "reveal"] as const;
let shownOverlay = "";
/**
 * Which one is up, on body as data-battle-overlay="sheet" (and so on), so
 * CSS can say "over the results" without a :has() rule on body that Chrome
 * rechecks on every change inside the overlay (CLAUDE.md): the toast and
 * the update note move off a sheet's buttons (ui/components.css,
 * style.css), the chat buttons go flat on it (match-sheet.css). Written
 * only when it changes, never on a write that keeps the same screen.
 */
function markWholeScreen(element: HTMLElement, markup: string) {
  const kind =
    markup === ""
      ? ""
      : (WHOLE_SCREEN.find((k) => element.classList.contains(`is-${k}`)) ?? "");
  if (kind === shownOverlay) return;
  shownOverlay = kind;
  if (kind) document.body.dataset.battleOverlay = kind;
  else delete document.body.dataset.battleOverlay;
}
export function setOverlayMarkup(
  element: HTMLElement,
  markup: string,
  scrollKey?: string,
  /** Same value as last time: the same panel, so it doesn't pop in again. */
  panelKey = scrollKey,
) {
  if (element.id === "arena-overlay") markWholeScreen(element, markup);
  if (markupByElement.get(element) === markup) return false;
  const samePanel =
    panelKey !== undefined && element.dataset?.popKey === panelKey;
  const previousPop = samePanel
    ? popOf(element.firstElementChild)?.currentTime
    : undefined;
  const previousScroll = scrollKey
    ? element.querySelector<HTMLElement>(".panel-scroll")
    : null;
  const scrollTop =
    scrollKey && element.dataset.panelKey === scrollKey
      ? (previousScroll?.scrollTop ?? 0)
      : 0;
  const active = scrollKey ? document.activeElement : null;
  const focusId = active && element.contains(active) ? active.id : "";
  element.innerHTML = markup;
  markupByElement.set(element, markup);
  if (panelKey !== undefined) element.dataset.popKey = panelKey;
  else if (element.dataset?.popKey) delete element.dataset.popKey;
  if (samePanel) {
    const pop = popOf(element.firstElementChild);
    if (pop && typeof previousPop === "number") pop.currentTime = previousPop;
    else pop?.finish();
  }
  if (element.id === "arena-overlay") watchSheetScroll(element);
  if (scrollKey) {
    element.dataset.panelKey = scrollKey;
    const scroller = element.querySelector<HTMLElement>(".panel-scroll");
    if (scroller) scroller.scrollTop = scrollTop;
    const focus = focusId && document.getElementById(focusId);
    if (focus && element.contains(focus) && !focus.hasAttribute("disabled"))
      focus.focus({ preventScroll: true });
  }
  return true;
}
