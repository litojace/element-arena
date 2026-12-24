/** Every chapter with a trail, for the tests that hold them to one set of
 *  rules: the catalog's, and those painted ahead of it. */
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryChapter } from "../../packages/shared/src/story/types";

/**
 * Trails painted before their chapter is in the catalog, held to the same
 * rules: every stop on their way, the ones with a scene as stages. The
 * chapter's own row takes over once it is there.
 */
const DRAFTS = [
  {
    id: "finale",
    way: [
      { kind: "stage", id: "c8.opening" },
      { kind: "stage", id: "finale-t1" },
      { kind: "comic", id: "c8.tunnel" },
      { kind: "stage", id: "finale-t2" },
      { kind: "comic", id: "c8.reveal" },
      { kind: "stage", id: "finale-t3" },
      { kind: "comic", id: "c8.seed" },
      { kind: "stage", id: "finale-t4" },
      { kind: "comic", id: "c8.shy" },
      { kind: "stage", id: "finale-t5" },
      { kind: "comic", id: "c8.bump" },
      { kind: "comic", id: "c8.evening" },
    ],
  },
] as const;
export const draftOf = (id: string) => DRAFTS.find((d) => d.id === id);
export const TRAILS: readonly StoryChapter[] = [
  ...STORY_CHAPTERS,
  ...DRAFTS.filter(({ id }) => !STORY_CHAPTERS.some((c) => c.id === id)).map(
    ({ id, way }) =>
      ({
        id,
        stages: way
          .filter(({ kind }) => kind === "stage")
          .map((stop) => ({ id: stop.id, trail: "main", follows: null })),
      }) as unknown as StoryChapter,
  ),
];
