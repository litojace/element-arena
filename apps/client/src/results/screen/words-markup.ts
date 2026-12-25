/**
 * The words beside the court: how it ended, the big moments, what the match
 * paid, what comes next, and the way on. One set of slots for every kind of
 * match; a slot with nothing in it isn't there.
 */
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import type { EndView, Moment, Note, Status } from "../end/view";
import { endButton } from "./button-markup";
import { medal } from "./medal";
import { reward } from "./progress-markup";
import { goalsMarkup, prizesMarkup } from "./story-markup";

/** Details names the rest (details-markup.ts). */
export const MOMENTS_SHOWN = 2;
/** The one button of the screen that is no action of the match's. */
export const DETAILS_BUTTON = "result-details";

/** What went to Details for want of room: the note, a story's goals in words. */
export interface Moved {
  note: boolean;
  goals: boolean;
}
export const WHOLE: Moved = { note: false, goals: false };

/** Nothing was paid (yet): the head and a line or two are all there is. */
const paidNothing = (v: EndView) =>
  !v.story && !v.moments.length && !v.rewards.length;
/** The line; a story's stars beside it, once their words are in Details. */
function lineMarkup({ line, story }: EndView, moved: Moved) {
  const words = line ? `<p class="rx-line">${esc(line)}</p>` : "";
  return story && moved.goals
    ? `<div class="rx-under">${words}${goalsMarkup(story, true)}</div>`
    : words;
}
const head = (v: EndView, moved: Moved) =>
  `<header class="rx-head${paidNothing(v) ? " is-alone" : ""}"><p class="rx-mode"><b style="color:var(--mode-${v.mode.token})">${esc(v.mode.word)}</b> ${esc(v.mode.place)}</p><h2 id="rx-title">${esc(v.title)}</h2>${lineMarkup(v, moved)}</header>`;
const moment = (m: Moment) =>
  `<li>${medal(m)}<b>${esc(m.title)}</b><small>${esc(m.note)}</small></li>`;
const list = (name: string, items: string[]) =>
  items.length
    ? `<ul class="${name}" data-count="${items.length}">${items.join("")}</ul>`
    : "";
const status = (s: Status | undefined) =>
  s ? `<p class="rx-status is-${s.tone}" role="status">${esc(s.text)}</p>` : "";
/** What comes next: here, or in Details when the words are too many. */
export const noteMarkup = (n: Note | undefined) =>
  n
    ? `<div class="rx-note"><p>${esc(n.text)}</p>${n.offers ? `<div class="rx-offers">${n.offers.map((b) => endButton(b)).join("")}</div>` : ""}</div>`
    : "";

/** Everything above the buttons. */
export const wordsMarkup = (v: EndView, moved: Moved = WHOLE) =>
  `${head(v, moved)}<div class="rx-paid">${v.story && !moved.goals ? goalsMarkup(v.story) : ""}${list("rx-moments", v.moments.slice(0, MOMENTS_SHOWN).map(moment))}${list("rx-rewards", v.rewards.map(reward))}${v.story ? prizesMarkup(v.story) : ""}${status(v.status)}${moved.note ? "" : noteMarkup(v.note)}</div>`;

/** Leave, Details where there are any, and the one gold button. */
export const footMarkup = (
  { leave, main, ready }: EndView,
  withDetails: boolean,
) =>
  `${endButton(leave, "is-leave")}${withDetails ? endButton({ id: DETAILS_BUTTON, label: t("results.end.details") }, "rx-more") : ""}${main ? `<span class="rx-go">${ready ? `<small>${esc(ready)}</small>` : ""}${endButton(main, "is-primary")}</span>` : ""}`;
