// The tests' own reading of the story's words (tests/helpers/story-words.ts):
// a chapter's words may come before its stages, a wrong id never passes.
import { expect, it } from "vitest";
import { storyWordIds } from "../helpers/story-words";

const read = (...ids: string[]) =>
  storyWordIds(
    Object.fromEntries(ids.map((id) => [`story.name.${id}`, "A name"])),
    "story.name.",
  );

it("holds a chapter in the game to its catalog, unknown stages included", () => {
  expect(read("c1-t1", "c1-t99")).toEqual({
    inGame: ["c1-t1", "c1-t99"],
    early: [],
  });
});

it("fails on a chapter the story doesn't have", () => {
  expect(() => read("c11-t1")).toThrow('the story has no chapter "c11"');
});
