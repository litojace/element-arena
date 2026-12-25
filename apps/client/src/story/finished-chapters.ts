/**
 * The Story chapters this player has finished (their last fight won), kept
 * for what must not give a chapter's end away before then
 * (stickers/secret-packs.ts). Read live. Unknown counts as not finished: a
 * guest, before the story has loaded, or offline.
 *
 * Told by the signed-in account's story state (app/story-finished-wiring.ts,
 * and the world map when it loads it) and by a stage won just now
 * (story-result-store.ts). A finished chapter stays finished, so telling only
 * adds; another account starts from nothing.
 */
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import type { StoryState } from "../../../../packages/shared/src/story/progress";

const finished = new Set<string>();
const watchers = new Set<() => void>();

export const chapterFinished = (chapter: string) => finished.has(chapter);

/** `told` runs whenever what is finished changes. */
export const onFinishedChapters = (told: () => void) => void watchers.add(told);

function add(chapters: readonly string[]) {
  const before = finished.size;
  for (const id of chapters) finished.add(id);
  if (finished.size !== before) for (const told of watchers) told();
}

/** The chapters done in this player's story state. */
export const noteStoryState = (state: StoryState) =>
  add(state.chapters.filter((c) => c.done).map((c) => c.id));

/** A stage saved as won: its chapter is finished if it is the last one. */
export function noteStageWon(stageId: string) {
  const found = storyStage(stageId);
  if (found?.chapter.finale === stageId) add([found.chapter.id]);
}

/** Another account, or none: nothing is known of them yet. */
export function forgetFinishedChapters() {
  if (!finished.size) return;
  finished.clear();
  for (const told of watchers) told();
}
