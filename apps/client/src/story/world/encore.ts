/**
 * A stage's Encore on the map (docs/story/02-chapters.md on
 * claude/story-design, "Encore"): the stage again, harder, open once its
 * three stars are won. The server decides (service.ts, mustBeOpen) and
 * keeps the clear (`StoryStageState.encore`); this only shows it: where it
 * stands, its part of the stage's card, and its mark beside the stop's
 * stars. Styles: themes/poster/story-encore.css.
 */
import type { StoryStageState } from "../../../../../packages/shared/src/story/progress";
import { ALL_STARS } from "../../../../../packages/shared/src/story/star-goals";
import type { StoryStage } from "../../../../../packages/shared/src/story/types";
import { t, translated } from "../../i18n";
import { esc } from "../../ui/components";

/**
 * `none`: the stage has no Encore, or can't be played yet itself. `stars`:
 * it waits for the third star. `open`: it can be played. `won`: it was.
 */
export type EncoreStatus = "none" | "stars" | "open" | "won";

export function encoreStatus(
  stage: Pick<StoryStage, "encore">,
  state: Pick<StoryStageState, "open" | "stars" | "encore"> | undefined,
): EncoreStatus {
  if (stage.encore === null || !state?.open) return "none";
  if (state.stars !== ALL_STARS) return "stars";
  return state.encore ? "won" : "open";
}

/** Whether the Encore can be played, for the first time or again. */
export const encorePlayable = (status: EncoreStatus) =>
  status === "open" || status === "won";

/** The Encore's note: lit in the story's colour once won, dim before. */
const note = (won: boolean) =>
  `<svg class="wm-encore-note${won ? " is-won" : ""}" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8.5" cy="18.4" rx="5.2" ry="4.2"/><path d="M10.6 18.4V1.8h3.1c.4 3.8 6.6 4.6 6.6 10 0 1.7-.6 3.1-1.5 4.2.2-3.9-2.4-5.5-5.1-6v8.4Z"/></svg>`;

/** Its mark beside a stop's three stars, once they are all won. */
export const encoreMark = (status: EncoreStatus) =>
  encorePlayable(status) ? note(status === "won") : "";

/** A stop's name for screen readers, with its Encore when that was won. */
export const withEncore = (label: string, status: EncoreStatus) =>
  status === "won" ? `${label}, ${t("storymap.encore.won")}` : label;

/**
 * The heading over a stage's star goals: what the three stars open. None
 * once they are all won: lit, they say it, and the Encore needs the room.
 */
export const goalsHeading = (status: EncoreStatus) =>
  encorePlayable(status)
    ? ""
    : `<span class="wm-sub">${esc(t(status === "stars" ? "storymap.encore.opens" : "storymap.goals"))}</span>`;

/**
 * The card's lines on an Encore that can be played: its chapter's own
 * (`story.encore.<stage id>`, in the chapter's words) or the plain one.
 */
export function encoreBlock(stageId: string, status: EncoreStatus) {
  if (!encorePlayable(status)) return "";
  const line = translated(`story.encore.${stageId}`, t("storymap.encore.line"));
  return `<div class="wm-encore"><span class="wm-sub">${note(status === "won")}${esc(t(status === "won" ? "storymap.encore.won" : "storymap.encore"))}</span><p class="wm-line">${esc(line)}</p></div>`;
}

/**
 * An open stage's buttons: Play alone in gold until its Encore can be
 * played; then the Encore, what is left to win here, is the gold one.
 */
export function stageButtons(stageId: string, status: EncoreStatus) {
  const button = (hook: string, words: string, main: boolean) =>
    `<button type="button" class="ui-btn${main ? " is-primary" : ""}" ${hook}="${esc(stageId)}"><span>${esc(words)}</span></button>`;
  const encore = encorePlayable(status);
  return `<div class="wm-acts${encore ? "" : " is-one"}">${button("data-wm-play", t("storymap.play"), !encore)}${encore ? button("data-wm-encore", t("storymap.encore.play"), true) : ""}</div>`;
}
