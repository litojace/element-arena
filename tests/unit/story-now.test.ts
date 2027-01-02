import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryState } from "../../packages/shared/src/story/progress";
import {
  newestOpen,
  storyNow,
} from "../../apps/client/src/story/intro/story-now";
import { storyintro as en } from "../../apps/client/src/i18n/areas/storyintro/en";
import es from "../../apps/client/src/i18n/areas/storyintro/es";
import ja from "../../apps/client/src/i18n/areas/storyintro/ja";
import ko from "../../apps/client/src/i18n/areas/storyintro/ko";
import vi from "../../apps/client/src/i18n/areas/storyintro/vi";
import zh from "../../apps/client/src/i18n/areas/storyintro/zh-Hans";
import { mainStages, storyAfter, storyDone } from "../visual/story-told";

// Where a player is in the story, for the Lobby's card and PLAY's
// (apps/client/src/story/intro/story-now.ts): one answer for both.
const at = (state: StoryState, visited = 1) => storyNow(state, visited)!;

describe("where a player is in the story", () => {
  it("before the first stage: chapter 1, no stars, new until visited", () => {
    const now = at(storyAfter(0), 0);
    expect(now).toMatchObject({
      moment: "before",
      chapter: { id: "c1", order: 1 },
      stars: { won: 0, of: 0 },
      isNew: true,
    });
    expect(at(storyAfter(0), 1).isNew).toBe(false);
  });

  it("partway: the next main stage by its number on the trail", () => {
    const now = at(storyAfter(3));
    expect(now).toMatchObject({ moment: "stage", isNew: false });
    expect(now.stage).toEqual({ id: "c1-t4", n: 4 });
    expect(now.stars.won).toBe(9);
    // Every stage of the chapter counts, its side ones too.
    expect(now.stars.of).toBe(STORY_CHAPTERS[0].stages.length * 3);
  });

  it("a finished chapter: the next one waits, new until visited", () => {
    const next = storyAfter(mainStages("c1"));
    expect(newestOpen(next)).toBe(2);
    expect(at(next)).toMatchObject({
      moment: "chapter",
      chapter: { id: "c2" },
      isNew: true,
    });
    expect(at(next, 2).isNew).toBe(false);
  });

  it("into the next chapter: its stage, and the stars of both", () => {
    const now = at(storyAfter(mainStages("c1"), 1), 2);
    expect(now).toMatchObject({
      moment: "stage",
      stage: { id: "c2-t2", n: 2 },
    });
    expect(now.stars.won).toBe((mainStages("c1") + 1) * 3);
  });

  it("everything cleared: done, on the last chapter", () => {
    const now = at(storyDone(), 0);
    expect(now.moment).toBe("done");
    // Played on another phone: this one was never at the map.
    expect(now.isNew).toBe(false);
    expect(now.chapter.id).toBe(STORY_CHAPTERS.at(-1)!.id);
    expect(now.stage).toBeUndefined();
  });

  it("no chapter open: nothing to show", () => {
    expect(storyNow({ ...storyAfter(0), chapters: [] }, 0)).toBeNull();
  });
});

it("whoever has finished the story isn't promised another chapter", () => {
  for (const words of [en, vi, es, zh, ja, ko])
    expect(words["storyintro.card.done.line"]).not.toMatch(
      /soon|sắp|pronto|敬请期待|近日|곧/i,
    );
});

describe("a chapter's pictures", () => {
  // <chapter>-scene behind PLAY's card, <chapter>-place on the Lobby's.
  it.each([
    ["paint.py", "scene", "["],
    ["places.py", "place", "("],
  ])("%s knows every chapter, and its picture is here", (file, kind, open) => {
    const root = join(__dirname, "../..");
    const painter = readFileSync(
      join(root, "scripts/story-windows", file),
      "utf8",
    );
    for (const { id } of STORY_CHAPTERS) {
      expect(painter, id).toContain(`"${id}": ${open}`);
      const picture = `${id}-${kind}.webp`;
      expect(
        existsSync(join(root, "apps/client/src/story/intro/painted", picture)),
        `${picture}: run scripts/story-windows/${file}`,
      ).toBe(true);
    }
  });
});
