/** What a story stage is called, wherever it is named. */
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import type {
  StoryChapter,
  StoryStage,
} from "../../../../packages/shared/src/story/types";
import { t, translated } from "../i18n";
import { esc } from "../ui/components";

/**
 * What the one chapter without a Keeper, and so without a number, is called
 * everywhere: on the map, its cards, its prizes, its fights and its comics.
 */
export const finaleLabel = () => t("story.finale.kicker");
/** A stage's number on its trail: the map's stone and every name of it. */
export const stageNumber = (chapter: StoryChapter, stage: StoryStage) =>
  chapter.stages
    .filter((s) => s.trail === stage.trail)
    .findIndex((s) => s.id === stage.id) + 1;

/** "Stage 2", "Side stage 1", with " · Encore" for an Encore. */
export function stageLabel(stageId: string, encore: boolean) {
  const found = storyStage(stageId);
  if (!found) return esc(stageId);
  const { chapter, stage } = found;
  const name = t(
    stage.trail === "main" ? "story.stage.main" : "story.stage.side",
    { n: stageNumber(chapter, stage) },
  );
  return encore ? t("story.stage.encore", { stage: name }) : name;
}

/**
 * "Story · Chapter 1 · Stage 2": the small line over a stage's cards. The
 * finale goes by its name.
 */
export function stageKicker(stageId: string, encore: boolean) {
  const chapter = storyStage(stageId)?.chapter;
  const stage = stageLabel(stageId, encore);
  return chapter?.keeper === null
    ? t("story.result.kickerFinale", { finale: finaleLabel(), stage })
    : t("story.result.kicker", { chapter: chapter?.order ?? 1, stage });
}
/**
 * A briefing's first line, the same in every kind of room: "Story · Chapter
 * 1 · Stage 2 · Don't Wake the Mountain". A chapter names its stages as
 * `story.name.<stage id>`; one without a name ends at its number.
 */
export const briefingKicker = (stageId: string, encore: boolean) =>
  [stageKicker(stageId, encore), translated(`story.name.${stageId}`, "")]
    .filter(Boolean)
    .join(" · ");
