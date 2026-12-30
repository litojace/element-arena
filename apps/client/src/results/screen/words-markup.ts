/**
 * The words beside the court: how it ended, the big moments, what the match
 * paid, what comes next, and the way on. One set of slots for every kind of
 * match; a slot with nothing in it isn't there.
 */
import { t } from "../../i18n";
import { nextPrizeButton } from "../../spire/prize/next";
import { coinWords } from "../../ui/coin-words";
import { esc } from "../../ui/components";
import type { EndView, Moment, Note, Status, StatusTone } from "../end/view";
import { endButton } from "./button-markup";
import { medal } from "./medal";
import { reward } from "./progress-markup";
import { goalsMarkup, keeperNoteMarkup, prizesMarkup } from "./story-markup";

/** Details names the rest (details-markup.ts). */
export const MOMENTS_SHOWN = 2;
/** The one button of the screen that is no action of the match's. */
export const DETAILS_BUTTON = "result-details";

/** What went to Details for want of room: the note, a story's goals in words,
 *  where to play the Keeper's note it gave. */
export interface Moved {
  note: boolean;
  goals: boolean;
  keeperNote: boolean;
}
export const WHOLE: Moved = { note: false, goals: false, keeperNote: false };

/** Nothing was paid and nothing is on its way (somebody watching): the head
 *  and a line or two are all there is. While it saves, the head stands where
 *  it will once the rewards are here. */
const standsAlone = (v: EndView) =>
  !v.story && !v.moments.length && !v.rewards.length && !v.status;
/** The line; a story's stars beside it, then its Keeper's note by name, once
 *  their words are in Details. */
function lineMarkup({ line, story }: EndView, moved: Moved) {
  const words = line ? `<p class="rx-line">${esc(line)}</p>` : "";
  return story && moved.goals
    ? `<div class="rx-under">${words}${goalsMarkup(story, true)}${moved.keeperNote ? keeperNoteMarkup(story, true) : ""}</div>`
    : words;
}
const head = (v: EndView, moved: Moved) =>
  `<header class="rx-head${standsAlone(v) ? " is-alone" : ""}"><p class="rx-mode"><b style="color:var(--mode-${v.mode.token})">${esc(v.mode.word)}</b> ${esc(v.mode.place)}</p><h2 id="rx-title">${esc(v.title)}</h2>${lineMarkup(v, moved)}</header>`;
/** A medal and its words; its note, unless a reward below says the same. */
const moment = (rewards: EndView["rewards"]) => (m: Moment) =>
  `<li>${medal(m)}<b>${esc(m.title)}</b>${rewards.some((r) => r.label === m.note) ? "" : `<small${m.inCoins ? ' class="is-coins"' : ""}>${coinWords(m.note)}</small>`}</li>`;
const list = (name: string, items: string[]) =>
  items.length
    ? `<ul class="${name}" data-count="${items.length}">${items.join("")}</ul>`
    : "";
/** Its last two words together: none stands on a line of its own. */
const lastTogether = (text: string) => text.replace(/ (\S+)$/, "\u00a0$1");
/** The words are cream whatever they say: the sign before them has the color. */
const SIGN: Partial<Record<StatusTone, string>> = { saved: "✓", error: "!" };
const status = (s: Status | undefined) => {
  if (!s) return "";
  const sign = SIGN[s.tone];
  return `<p class="rx-status is-${s.tone}" role="status">${sign ? `<i aria-hidden="true">${sign}</i> ` : ""}${esc(lastTogether(s.text))}</p>`;
};
/** What comes next: here, or in Details when the words are too many. */
export const noteMarkup = (n: Note | undefined) =>
  n
    ? `<div class="rx-note"><p>${esc(lastTogether(n.text))}</p>${n.offers ? `<div class="rx-offers">${n.offers.map((b) => endButton(b)).join("")}</div>` : ""}</div>`
    : "";

/** Everything above the buttons. */
export const wordsMarkup = (v: EndView, moved: Moved = WHOLE) =>
  `${head(v, moved)}<div class="rx-paid${v.prize ? " has-prize" : ""}">${v.story && !moved.goals ? goalsMarkup(v.story) : ""}${list("rx-moments", v.moments.slice(0, MOMENTS_SHOWN).map(moment(v.rewards)))}${list("rx-rewards", v.rewards.map(reward))}${v.story ? prizesMarkup(v.story, moved.keeperNote) : ""}${status(v.status)}${nextPrizeButton(v.prize, "rx-prize")}${moved.note ? "" : noteMarkup(v.note)}</div>`;

/** Leave or a second thing to do, Details where there are any, and the one
 *  gold button. */
export const footMarkup = (
  { leave, second, main, ready }: EndView,
  withDetails: boolean,
) =>
  `${leave ? endButton(leave, "is-leave") : ""}${second ? endButton(second) : ""}${withDetails ? endButton({ id: DETAILS_BUTTON, label: t("results.end.details") }, "rx-more") : ""}${main ? `<span class="rx-go">${ready ? `<small>${esc(ready)}</small>` : ""}${endButton(main, "is-primary")}</span>` : ""}`;
