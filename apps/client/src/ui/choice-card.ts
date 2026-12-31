/**
 * The card of every "pick one of these" screen: a PvP rite, a raid rite, a
 * blessing of the Spire. The thing itself, its name, what it changes.
 * Looks: themes/poster/choice-card.css. Words come in already translated and
 * escaped where they may hold markup.
 */
import { esc } from "./components";

export interface ChoiceCard {
  /** The attribute the screen binds its press to, as `data-rite="…"`. */
  data: string;
  /** The thing's picture (markup). */
  art: string;
  name: string;
  /** A line under the name: the skill it changes, and what of it. */
  of?: string;
  /** A small sign on the picture's corner (markup). */
  badge?: string;
  /** What changes, in figures: before (dimmed), after (big). */
  figure?: { from?: string; to: string };
  /** The effect in words; markup, its numbers in <b>. */
  text?: string;
  /** Under the effect, what it goes with (markup): a line, or a few (`long`). */
  note?: { text: string; long: boolean };
  /** A gold ribbon and rim, for the few that count most. */
  ribbon?: string;
  /** The key that picks it, where there is a keyboard. */
  key?: string;
  state?: "picked" | "off";
}

const CHECK =
  '<i class="cc-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>';

/** A figure never parts from its unit at a line's end ("3 s", "3 giây"). */
const whole = (words: string) =>
  words.replace(/(\d) (?=(?:s|m|giây)(?!\p{L}))/gu, "$1\u00a0");

export function choiceCard(card: ChoiceCard) {
  const { figure, state } = card;
  const marks = [
    "choice-card",
    card.ribbon && "is-major",
    state === "picked" && "is-picked",
    state && "is-off",
  ].filter(Boolean);
  return `<button type="button" class="${marks.join(" ")}" ${card.data} aria-pressed="${state === "picked"}"${state ? " disabled" : ""}>${
    card.ribbon ? `<i class="cc-ribbon">${esc(card.ribbon)}</i>` : ""
  }${card.key ? `<kbd>${esc(card.key)}</kbd>` : ""}<span class="cc-art">${card.art}${
    card.badge ? `<i class="cc-badge">${card.badge}</i>` : ""
  }</span><span class="cc-name"><b>${esc(card.name)}</b>${
    card.of ? `<small>${esc(card.of)}</small>` : ""
  }</span>${
    figure
      ? `<span class="cc-figure"><span>${figure.from ? `<s>${esc(figure.from)}</s><i>→</i>` : ""}<b>${esc(figure.to)}</b></span></span>`
      : ""
  }${card.text ? `<span class="cc-text">${whole(card.text)}</span>` : ""}${card.note ? `<span class="cc-note">${whole(card.note.text)}</span>` : ""}${state === "picked" ? CHECK : ""}</button>`;
}

/** The cards in their row (`row`) or their grid of small ones (`grid`). */
export const choiceCards = (
  cards: readonly ChoiceCard[],
  shape: "row" | "grid",
) => {
  const marks = [
    "choice-cards",
    `is-${shape}`,
    !cards.some(({ text }) => text) && "is-brief",
    // The pictures of a row stay one size: they make room for its longest note.
    cards.some(({ note }) => note) && "is-noted",
    cards.some(({ note }) => note?.long) && "is-long",
  ].filter(Boolean);
  return `<div class="${marks.join(" ")}" style="--cards:${cards.length}">${cards.map(choiceCard).join("")}</div>`;
};
