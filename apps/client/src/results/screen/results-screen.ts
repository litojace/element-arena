/**
 * The end of every match: the court, the fighters on it and the words beside
 * them, from one EndView (results/end/). The stage is made ahead
 * (stage-keeper.ts); the words are written again as rewards arrive, each
 * part on its own, so nothing that stays is touched.
 */
import type { Snapshot } from "@arena/shared";
import { setOverlayMarkup } from "../../overlay";
import { reducedMotion } from "../../reduced-motion";
import { watchSheetScroll } from "../../sheet-scroll";
import type { EndView } from "../end/view";
import { detailsMarkup } from "./details-markup";
import { pressEndButton } from "./end-actions";
import { medalMetal } from "./medal";
import { finishStage, showStage } from "./stage-keeper";
import { DETAILS_BUTTON, footMarkup, wordsMarkup } from "./words-markup";

/** A beaten raid boss falls on the court first (style.css, raid-victory-reveal). */
const FALL_MS = 2400;
const waitFor = (overlay: HTMLElement) =>
  overlay.classList.contains("raid-victory-reveal") && !reducedMotion()
    ? FALL_MS
    : 0;

/** The match on show, whether its Details are open, and what has come in. */
let open:
  | {
      key: string;
      view: EndView;
      details: boolean;
      /** The words last fitted, and whether their note went to Details. */
      words?: string;
      noteMoved?: boolean;
    }
  | undefined;
const seen = new Set<string>();

const shell = (key: string, { mood }: EndView) =>
  `<section class="rx is-${mood}" role="dialog" aria-labelledby="rx-title" data-end="${key}">${medalMetal}<div class="rx-body"><div class="rx-words"></div><footer class="rx-foot"></footer></div><div class="rx-details"></div></section>`;

/** The title and the medals' names, each on its one line: at the largest
 *  size, up to the stylesheet's, at which it fits. */
function fitNames(words: HTMLElement) {
  for (const name of Array.from(
    words.querySelectorAll<HTMLElement>("h2, .rx-moments b"),
  )) {
    const room = name.clientWidth,
      wide = name.scrollWidth,
      size = parseFloat(getComputedStyle(name).fontSize);
    if (wide > room)
      name.style.fontSize = `${Math.floor((size * room) / wide)}px`;
  }
}
/** The gold button's slant may stand this far past its box. */
const SLANT = 2;
/** Long words need the room: first the small buttons drop their icons, then
 *  the gold one does, in a smaller size. */
const TIGHTER = ["is-tight", "is-tightest"];
function fitFoot(foot: HTMLElement) {
  foot.classList.remove(...TIGHTER);
  for (const step of TIGHTER) {
    if (foot.scrollWidth <= foot.clientWidth + SLANT) return;
    foot.classList.add(step);
  }
}
/** What came in before stays as it is when something else does. */
function settleSeen(words: HTMLElement) {
  for (const item of Array.from(
    words.querySelectorAll<HTMLElement>(".rx-moments li, .rx-rewards li"),
  )) {
    const what = item.textContent ?? "";
    item.classList.toggle("is-seen", seen.has(what));
    seen.add(what);
  }
}

const overflows = (element: HTMLElement) =>
  element.scrollHeight > element.clientHeight + 1;

/** The words, whole: when they are too many, the note is read in Details. */
function drawWords(words: HTMLElement) {
  if (!open) return;
  const { view, key } = open,
    whole = wordsMarkup(view);
  if (open.words === whole) return;
  open.words = whole;
  const write = (markup: string) => {
    setOverlayMarkup(words, markup, `${key}:words`);
    fitNames(words);
  };
  write(whole);
  open.noteMoved =
    !!view.note && overflows(words.querySelector<HTMLElement>(".rx-paid")!);
  if (open.noteMoved) write(wordsMarkup(view, false));
  settleSeen(words);
}

function draw(root: HTMLElement) {
  if (!open) return;
  const { view, key, details } = open,
    part = (name: string) => root.querySelector<HTMLElement>(`.${name}`)!;
  drawWords(part("rx-words"));
  const foot = part("rx-foot");
  if (setOverlayMarkup(foot, footMarkup(view), `${key}:foot`)) fitFoot(foot);
  setOverlayMarkup(
    part("rx-details"),
    details ? detailsMarkup(view, open.noteMoved) : "",
    `${key}:details`,
  );
  root.classList.toggle("has-details", details);
  watchSheetScroll(root.parentElement!);
}
function toggleDetails(root: HTMLElement, on: boolean) {
  if (!open || open.details === on) return;
  open.details = on;
  draw(root);
  const next = on ? "[data-ui-close]" : `#${DETAILS_BUTTON}`;
  root.querySelector<HTMLElement>(next)?.focus({ preventScroll: true });
}

function listen(root: HTMLElement) {
  // A tap finishes the show; it still presses what it lands on.
  root.addEventListener("pointerdown", () => {
    root.classList.add("is-shown");
    finishStage();
  });
  root.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("button");
    if (!button || button.disabled) return;
    if (button.id === DETAILS_BUTTON) return toggleDetails(root, true);
    if (button.dataset.uiClose !== undefined) return toggleDetails(root, false);
    pressEndButton(button);
  });
  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !open?.details) return;
    event.stopPropagation();
    toggleDetails(root, false);
  });
}

/** Shows `view` as the end of the match `key`; again as it changes. */
export function showResults(
  overlay: HTMLElement,
  view: EndView,
  { key, state, myId }: { key: string; state: Snapshot; myId: string },
) {
  if (open?.key !== key) {
    seen.clear();
    open = { key, view, details: false };
  } else open.view = view;
  overlay.style.pointerEvents = "auto";
  const fresh = setOverlayMarkup(overlay, shell(key, view)),
    root = overlay.querySelector<HTMLElement>(".rx")!;
  if (fresh) {
    open.words = undefined;
    listen(root);
    const wait = waitFor(overlay);
    root.style.setProperty("--wait", `${wait}ms`);
    showStage(state, myId, view.cast, root, wait);
  }
  draw(root);
}
