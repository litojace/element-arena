/**
 * What a story stage's rules change: in its battle, as the room names them
 * in every snapshot (`story`: packages/shared/src/story/room-plan.ts,
 * storySnapshot), and in words, on the stage's cards. The server enforces
 * each rule; this only shows it.
 */
import type { ArcadeId } from "../../../../packages/shared/src/arcade";
import type {
  MutatorId,
  Snapshot,
} from "../../../../packages/shared/src/index";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import type {
  StoryRule,
  StoryStage,
} from "../../../../packages/shared/src/story/types";
import { t, translated } from "../i18n";

/**
 * The room on screen is a story stage played without ultimates (chapter 1's
 * T2): the server keeps the meter at 0, and the ultimate button shows a
 * hush mark (themes/poster/story-battle.css).
 */
export const storyNoUltimate = (
  state: Pick<Snapshot, "story"> | undefined,
): boolean => !!state?.story?.noUltimate;

/** A rule's words: its chapter's own (`story.rule.<rule>.<chapter>`) if it has some, else the plain ones. */
const ruleLine = (rule: RuleWords, chapter: string | undefined) =>
  translated(`story.rule.${rule}.${chapter}`, t(`story.rule.${rule}`));

/** Why the ultimate is hushed, on its button. */
export const noUltimateLine = (
  state: Pick<Snapshot, "story"> | undefined,
): string =>
  ruleLine("noUltimate", storyStage(state?.story?.stageId ?? "")?.chapter.id);

/**
 * The rules with a line of their own. Not a match's length or its calm
 * court, which play by themselves, nor a body to keep alive, which a star
 * goal names.
 */
type RuleWords = "noUltimate" | ArcadeId | Exclude<MutatorId, "quick" | "calm">;

function ruleWords(rule: StoryRule): RuleWords | undefined {
  switch (rule.kind) {
    case "no-ultimate":
      return "noUltimate";
    case "arcade":
      return rule.event;
    case "mutator":
      return rule.id === "quick" || rule.id === "calm" ? undefined : rule.id;
    case "escort":
      return undefined;
  }
}

/** What a stage's rules change, one line each, for its cards. */
export function stageRuleLines({
  id,
  rules = [],
}: Pick<StoryStage, "id" | "rules">): string[] {
  const chapter = storyStage(id)?.chapter.id;
  return rules.flatMap((rule) => {
    const words = ruleWords(rule);
    return words ? [ruleLine(words, chapter)] : [];
  });
}
