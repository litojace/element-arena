/**
 * The end of every match: the court, the fighters on it and the words beside
 * them, from one EndView (results/end/). The stage is made ahead
 * (stage-keeper.ts); the words are written again as rewards arrive, each
 * part on its own, so nothing that stays is touched.
 */
import type { CharacterId, Snapshot } from "@arena/shared";
import { byPointer } from "../../input/click-origin";
import { setOverlayMarkup } from "../../overlay";
import { reducedMotion } from "../../reduced-motion";
import { watchSheetScroll } from "../../sheet-scroll";
import { openNextPrize } from "../../spire/prize/preview";
import type { EndView } from "../end/view";
import { MatchThumb } from "./match-thumb";
import { detailsMarkup, hasDetails } from "./details-markup";
import { pressEndButton } from "./end-actions";
import { resultsComeIn } from "./entrance";
import { fitFoot, fitWords } from "./fit-words";
import { medalMetal } from "./medal";
import { finishStory, playStory } from "./story-show";
import {
  finishStage,
  refitStage,
  showStage,
  stageRestsAt,
} from "./stage-keeper";
import { endOnWholeRow } from "./whole-rows";
import {
  DETAILS_BUTTON,
  WHOLE,
  footMarkup,
  wordsMarkup,
  type Moved,
} from "./words-markup";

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
      /** The words last fitted, and what of them went to Details. */
      words?: string;
      moved: Moved;
      /** The room they were fitted to (watchRoom). */
      room?: string;
      /** How long nothing shows yet (ms): a boss is falling. */
      wait: number;
    }
  | undefined;
const seen = new Set<string>();

const shell = (key: string, { mood }: EndView) =>
  `<section class="rx is-${mood}" role="dialog" aria-labelledby="rx-title" data-end="${key}">${medalMetal}<div class="rx-body"><div class="rx-words"></div><footer class="rx-foot"></footer></div><div class="rx-details"></div></section>`;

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

const roomOf = (el: HTMLElement) => `${el.clientWidth}x${el.clientHeight}`;

/** The words, whole: what has no room is read in Details. */
function drawWords(words: HTMLElement) {
  if (!open) return;
  const { view, key } = open,
    whole = wordsMarkup(view);
  if (open.words === whole) return;
  open.words = whole;
  open.room = roomOf(words);
  open.moved = fitWords(words, view, (moved) =>
    setOverlayMarkup(words, wordsMarkup(view, moved), `${key}:words`),
  );
  settleSeen(words);
  if (view.story) playStory(words, key, view.story, open.wait);
  resultsComeIn(words.closest(".rx")!, {
    saving: view.status?.tone === "busy",
    stageRestsAt: stageRestsAt(),
  });
}

/** The buttons; Details only when there is something in it. */
function drawFoot(foot: HTMLElement) {
  if (!open) return;
  const { view, key, moved } = open;
  if (
    setOverlayMarkup(
      foot,
      footMarkup(view, hasDetails(view, moved)),
      `${key}:foot`,
    )
  )
    fitFoot(foot);
}

function draw(root: HTMLElement) {
  if (!open) return;
  const { view, key, details } = open,
    part = (name: string) => root.querySelector<HTMLElement>(`.${name}`)!,
    foot = part("rx-foot");
  // The buttons first: the words are fitted to the room they leave. Then
  // again, for what the words had to send to Details.
  drawFoot(foot);
  drawWords(part("rx-words"));
  drawFoot(foot);
  const sheet = part("rx-details"),
    written = setOverlayMarkup(
      sheet,
      details ? detailsMarkup(view, open.moved) : "",
      `${key}:details`,
    ),
    list = sheet.querySelector<HTMLElement>(".rx-sheet-body");
  if (written && list) endOnWholeRow(list);
  root.classList.toggle("has-details", details);
  watchSheetScroll(root.parentElement!);
}
/**
 * The words' room changed: the chat opened beside them (results-beside.css),
 * the phone was turned. They are fitted anew, with nothing left to play.
 */
function watchRoom(root: HTMLElement) {
  const words = root.querySelector<HTMLElement>(".rx-words")!,
    foot = root.querySelector<HTMLElement>(".rx-foot")!;
  new ResizeObserver(() => {
    if (!open || !words.isConnected || open.room === roomOf(words)) return;
    root.classList.add("is-shown");
    finishStory(words);
    open.words = undefined;
    draw(root);
    fitFoot(foot);
    refitStage();
  }).observe(words);
}
function toggleDetails(root: HTMLElement, on: boolean) {
  if (!open || open.details === on) return;
  open.details = on;
  draw(root);
  const next = on ? "[data-ui-close]" : `#${DETAILS_BUTTON}`;
  root.querySelector<HTMLElement>(next)?.focus({ preventScroll: true });
}

function listen(root: HTMLElement, champion: CharacterId | undefined) {
  const thumb = new MatchThumb(performance.now());
  // A tap finishes the show; it still presses what it lands on.
  root.addEventListener("pointerdown", () => {
    thumb.down(performance.now());
    root.classList.add("is-shown");
    finishStage();
    finishStory(root.querySelector<HTMLElement>(".rx-words")!);
  });
  root.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("button");
    // (A key or a controller always means it.)
    const press = byPointer(event) ? thumb.takeClick() : "meant";
    if (press === "lifted" || !button || button.disabled) return;
    if (button.id === DETAILS_BUTTON) return toggleDetails(root, true);
    if (button.dataset.uiClose !== undefined) return toggleDetails(root, false);
    // Details can be closed again; the rest leave the results for good.
    if (press === "early") return;
    if (button.dataset.spirePrize !== undefined) {
      if (open?.view.prize && champion)
        openNextPrize(open.view.prize, champion);
      return;
    }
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
    open = { key, view, details: false, moved: WHOLE, wait: waitFor(overlay) };
  } else open.view = view;
  overlay.style.pointerEvents = "auto";
  const fresh = setOverlayMarkup(overlay, shell(key, view)),
    root = overlay.querySelector<HTMLElement>(".rx")!;
  if (fresh) {
    open.words = undefined;
    listen(root, state.players.find((p) => p.id === myId)?.character);
    root.style.setProperty("--wait", `${open.wait}ms`);
    showStage(state, myId, view.cast, root, open.wait);
  }
  draw(root);
  if (fresh) watchRoom(root);
}
