/** What a story stage is called, wherever it is named. */
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { t } from "../i18n";
import { esc } from "../ui/components";

/** "Stage 2", "Side stage 1", with " · Encore" for an Encore. */
export function stageLabel(stageId: string, encore: boolean) {
  const found = storyStage(stageId);
  if (!found) return esc(stageId);
  const { chapter, stage } = found;
  const n =
    chapter.stages
      .filter((s) => s.trail === stage.trail)
      .findIndex((s) => s.id === stage.id) + 1;
  const name = t(
    stage.trail === "main" ? "story.stage.main" : "story.stage.side",
    {
      n,
    },
  );
  return encore ? t("story.stage.encore", { stage: name }) : name;
}
