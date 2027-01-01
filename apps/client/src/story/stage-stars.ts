/** A stage's three stars in its briefing, a star and its goal each. */
import type { StoryStage } from "../../../../packages/shared/src/story/types";
import { menuIcon } from "../menu-icons";
import { esc } from "../ui/components";
import { goalText } from "./story-goal-words";

/** As a list across a match's Reveal (themes/poster/story-stars.css). */
export function stageStars(stage: StoryStage) {
  const goals = stage.goals
    .map(
      (goal) =>
        `<li>${menuIcon("star")}<span>${esc(goalText(goal, stage))}</span></li>`,
    )
    .join("");
  return `<ul class="story-stars">${goals}</ul>`;
}
