/**
 * The card of every "pick one of these" screen: a PvP rite, a raid rite (and
 * the Spire's blessings later). The thing itself, its name, what it changes.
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
  /** A gold ribbon and rim, for the few that count most. */
  ribbon?: string;
  /** The key that picks it, where there is a keyboard. */
  key?: string;
  state?: "picked" | "off";
}

const CHECK =
  '<i class="cc-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>';

export function choiceCard(card: ChoiceCard) {
  const { figure, state } = card;
  const marks = [
    "choice-card",
    card.ribbon && "is-major",
    figure && !card.text && "is-figure",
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
  }${card.text ? `<span class="cc-text">${card.text}</span>` : ""}${state === "picked" ? CHECK : ""}</button>`;
}

/** The cards in their row (`row`) or their grid of small ones (`grid`). */
export const choiceCards = (
  cards: readonly ChoiceCard[],
  shape: "row" | "grid",
) =>
  `<div class="choice-cards is-${shape}${cards.some((card) => card.text) ? "" : " is-brief"}" style="--cards:${cards.length}">${cards.map(choiceCard).join("")}</div>`;
