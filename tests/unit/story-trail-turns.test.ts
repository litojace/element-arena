import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { freshStoryState } from "../../apps/client/src/story/world/world-model";
import { trailPictureUrls } from "../../apps/client/src/story/world/trail/trail-pictures";
import {
  TRAIL_TURNS,
  chapterTurned,
  hasTurned,
} from "../../apps/client/src/story/world/trail/trail-turns";

// A trail's place can look otherwise until a stage of it is won (chapter 2's
// Flats lie dry until Tidelotl gives the tide back; owner's lead, 23 Dec).
describe("a trail's place turning with its story", () => {
  const c2 = STORY_CHAPTERS.find((c) => c.id === "c2")!;
  const keeper = TRAIL_TURNS.c2;

  it("turns once its stage has a star, whatever the others have", () => {
    const others = Object.fromEntries(
      c2.stages.filter((s) => s.id !== keeper).map((s) => [s.id, 7]),
    );
    expect(hasTurned("c2", {})).toBe(false);
    expect(hasTurned("c2", { ...others, [keeper]: 0 })).toBe(false);
    expect(hasTurned("c2", { [keeper]: 1 })).toBe(true);
    // An earlier stage played again changes nothing.
    expect(hasTurned("c2", { ...others, [keeper]: 1 })).toBe(true);
  });

  it("reads the same from the state the server sends", () => {
    const [state] = freshStoryState([c2]).chapters;
    expect(chapterTurned(state)).toBe(false);
    const won = state.stages.map((s) =>
      s.id === keeper ? { ...s, stars: 1 } : s,
    );
    expect(chapterTurned({ ...state, stages: won })).toBe(true);
  });

  it("a place nothing turns shows its own pictures all along", () => {
    for (const { id } of STORY_CHAPTERS.filter((c) => !TRAIL_TURNS[c.id])) {
      expect(hasTurned(id, {}), id).toBe(true);
      expect(trailPictureUrls(id, false), id).toEqual(
        trailPictureUrls(id, true),
      );
    }
  });

  it.each(["c2"])(
    "only the ground is another picture before %s turns",
    (id) => {
      const before = trailPictureUrls(id, false)!;
      const after = trailPictureUrls(id, true)!;
      expect(before.ground).toContain(`trail-${id}-ground-before`);
      expect(after.ground).not.toContain("before");
      expect(before.far).toBe(after.far);
    },
  );
});
