/**
 * What a story stage's rules change in its battle, as the room names them
 * in every snapshot (`story`: packages/shared/src/story/room-plan.ts,
 * storySnapshot). The server enforces each rule; this only shows it.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { t, translated } from "../i18n";

/**
 * The room on screen is a story stage played without ultimates (chapter 1's
 * T2): the server keeps the meter at 0, and the ultimate button shows a
 * hush mark (themes/poster/story-battle.css).
 */
export const storyNoUltimate = (
  state: Pick<Snapshot, "story"> | undefined,
): boolean => !!state?.story?.noUltimate;

/**
 * Why the ultimate is hushed, on its button: the chapter's own line
 * (`story.rule.noUltimate.<chapter>`) if it has one, else the plain rule.
 */
export function noUltimateLine(
  state: Pick<Snapshot, "story"> | undefined,
): string {
  const chapter = storyStage(state?.story?.stageId ?? "")?.chapter.id;
  return translated(
    `story.rule.noUltimate.${chapter}`,
    t("story.rule.noUltimate"),
  );
}
