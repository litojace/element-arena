// A story briefing's first line (apps/client/src/story/stage-label.ts): the
// same in every kind of room, ending in the stage's own name.
import { afterEach, describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { useLanguage } from "../../apps/client/src/i18n";
import {
  briefingKicker,
  stageLabel,
} from "../../apps/client/src/story/stage-label";
import { trailStops } from "../../apps/client/src/story/world/world-model";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";

const PREFIX = "story.name.";
const stages = STORY_CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));

describe("a briefing's first line", () => {
  afterEach(() => useLanguage(MESSAGES.en));

  it("names every stage of the catalog, in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      expect(
        Object.keys(lines)
          .filter((k) => k.startsWith(PREFIX))
          .map((k) => k.slice(PREFIX.length))
          .sort(),
        lang,
      ).toEqual([...stages].sort());
  });

  it("says the chapter, the stage and its name, Encore or not", () => {
    expect(briefingKicker("c1-t2", false)).toBe(
      "Story · Chapter 1 · Stage 2 · Don't Wake the Mountain",
    );
    expect(briefingKicker("c1-s2", true)).toBe(
      "Story · Chapter 1 · Side stage 1 · Encore · The Undefeated Rump",
    );
  });

  it("numbers every stage as its stone on the map does", () => {
    const state = buildStoryState(
      NO_STORY_PROGRESS,
      STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
      STORY_CONTENT,
      STORY_CHAPTERS,
    );
    for (const chapter of STORY_CHAPTERS) {
      const sent = state.chapters.find((c) => c.id === chapter.id)!;
      const [gone, ...rest] = sent.stages;
      // A server that doesn't know a stage yet leaves its number unused.
      for (const stages of [sent.stages, rest])
        for (const stop of trailStops(chapter, { ...sent, stages }, new Set()))
          if (stop.kind === "stage")
            expect(stageLabel(stop.stage.id, false), gone!.id).toMatch(
              new RegExp(`tage ${stop.n}$`),
            );
    }
  });

  it("speaks each language, and ends at the number without a name", () => {
    for (const { id } of LOCALES) {
      useLanguage(MESSAGES[id]);
      expect(briefingKicker("c1-t1", false), id).toContain(
        MESSAGES[id]["story.name.c1-t1"],
      );
    }
    useLanguage(MESSAGES.en);
    expect(briefingKicker("c9-t1", false)).toBe("Story · Chapter 1 · c9-t1");
  });
});
