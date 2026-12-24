/**
 * Chapter stamps on the player card (docs/story-rewards.md, "The chapter
 * stamp"): one for each chapter whose Keeper you beat, gold once you hold
 * every star of it. Both are read from rewards already claimed (the
 * finale's first clear and the last star chest), so a stamp is never lost
 * and needs no saving of its own.
 */
import { z } from "zod";
import { chestRef, stageRef } from "./rewards.js";
import type { StoryCatalog, StoryChapter } from "./types.js";

/** One stamp: the chapter's place in the story, and whether it is gold. */
export const chapterStampSchema = z.object({
  order: z.number().int().min(1).max(8),
  gold: z.boolean(),
});
export type ChapterStamp = z.infer<typeof chapterStampSchema>;

/** The answer of GET /api/story/stamps. */
export const chapterStampsSchema = z.object({
  stamps: z.array(chapterStampSchema).max(8),
});

/** The rewards whose claims earn a chapter's stamp and turn it gold. */
const refsOf = (chapter: StoryChapter) => ({
  earned: stageRef(chapter.finale),
  gold: chestRef(
    chapter.id,
    Math.max(...chapter.chests.map((chest) => chest.stars)),
  ),
});

/** Every ref these chapters' stamps are read from. */
export const stampRefs = (chapters: StoryCatalog) =>
  chapters.flatMap((c) => Object.values(refsOf(c)));

/** The stamps those claims earn, in the story's order. */
export function chapterStamps(
  claims: readonly string[],
  chapters: StoryCatalog,
): ChapterStamp[] {
  const claimed = new Set(claims);
  return chapters
    .filter((c) => claimed.has(refsOf(c).earned))
    .map((c) => ({ order: c.order, gold: claimed.has(refsOf(c).gold) }))
    .sort((a, b) => a.order - b.order);
}
