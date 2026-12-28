/**
 * What wins a friendship's next heart, as pure functions of the story state
 * and the catalog (packages/shared/src/story/friendship.ts has the rules):
 * the World Notebook says it under each friend (friends-view.ts). No DOM.
 */
import type { CharacterId } from "../../../../../packages/shared/src/index";
import {
  ALL_HEARTS,
  KEEPER_HEART,
  heartOf,
} from "../../../../../packages/shared/src/story/friendship";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import type {
  StoryCatalog,
  StoryChapter,
  StoryStage,
} from "../../../../../packages/shared/src/story/types";

export type NextHeart =
  /** Clear this stage. */
  | { kind: "stage"; chapter: StoryChapter; stage: StoryStage }
  /** Beat a Keeper as the champion. */
  | { kind: "as" }
  /** Its stage is in a chapter not shown yet. */
  | { kind: "later" }
  | { kind: "done" };

/** The champions a chapter makes friends of, in its rows' order. */
export const chapterFriends = (chapter: StoryChapter): CharacterId[] => [
  ...new Set(chapter.friends.map((f) => f.champion)),
];

/** The hearts (bits) the server says a champion has given. */
export const heartsOf = (state: StoryState, champion: CharacterId) =>
  state.friends.find((f) => f.champion === champion)?.hearts ?? 0;

/**
 * The next heart to go for: a stage named in a chapter this player is shown,
 * the Keeper's last (it closes its chapter); then a Keeper beaten as the
 * champion; then whatever a later chapter brings.
 */
export function nextHeart(
  champion: CharacterId,
  hearts: number,
  shown: StoryCatalog,
): NextHeart {
  if (hearts === ALL_HEARTS) return { kind: "done" };
  const deeds = shown.flatMap((chapter) =>
    chapter.friends
      .filter((f) => f.champion === champion && !(hearts & heartOf(f)))
      .flatMap((f) => {
        const stage = chapter.stages.find((s) => s.id === f.stage);
        return stage ? [{ kind: "stage" as const, chapter, stage }] : [];
      }),
  );
  return (
    deeds.find((d) => d.stage.kind !== "keeper") ??
    deeds[0] ??
    (hearts & KEEPER_HEART ? { kind: "later" } : { kind: "as" })
  );
}
